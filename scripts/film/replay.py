"""Capture the three film sequences from the benchmark's public reference actions."""

import argparse
import asyncio
import base64
import io
import json
import sys
from functools import partial
from pathlib import Path

from aiohttp import web
from PIL import Image
from playwright.async_api import async_playwright

FEATURES = ("michelson-doublet", "oildrop", "franckhertz")


def save_frame(target, number, encoded):
    with Image.open(io.BytesIO(base64.b64decode(encoded))) as image:
        image.convert("RGB").resize((960, 540), Image.Resampling.LANCZOS).save(
            target / f"{number:04}.jpg", quality=87
        )


async def capture(chromium, url, directory, output, catalog, task):
    source = directory / "tasks" / task
    target = output / task
    target.mkdir(parents=True, exist_ok=True)
    for frame in target.glob("[0-9][0-9][0-9][0-9].jpg"):
        frame.unlink()

    actions = json.loads((source / "reference-actions.json").read_text())
    if not actions or actions[-1]["action"] != "answer":
        raise ValueError(f"{task} has no final reference answer")
    browser = await chromium.launch(
        args=[
            "--use-angle=swiftshader",
            "--enable-unsafe-swiftshader",
            "--disable-dev-shm-usage",
        ]
    )
    try:
        page = await browser.new_page()
        await page.goto(url)
        await page.wait_for_function("Boolean(window.runtime)")
        binding = {
            "task": task,
            "spec": catalog[task],
            "config": json.loads((source / "config.json").read_text()),
        }
        first = await page.evaluate(
            "b => runtime.reset(b).then(state => state.image)", binding
        )
        save_frame(target, 0, first)
        for step, action in enumerate(actions[:-1], 1):
            if step % 2 == 0 or step == len(actions) - 1:
                encoded = await page.evaluate(
                    "a => runtime.act(a).then(state => state.image)", action
                )
                save_frame(target, step, encoded)
            else:
                await page.evaluate("a => runtime.act(a).then(() => null)", action)
        (target / "submission.json").write_text(json.dumps(actions[-1]))
        (target / "actions.json").write_text(json.dumps(actions))
    finally:
        await browser.close()


async def run(directory, output):
    sys.path.insert(0, str(directory / "server"))
    from catalog import CATALOG, world_module

    # Some apparatus factories take the preferred canvas size as a separate option.
    html = (
        (directory / "runtime.html")
        .read_text()
        .replace(
            "module[spec.factory]({config, canvas})",
            "module[spec.factory]({config, canvas, renderSize: [1280, 720]})",
        )
    )

    async def runtime(request):
        return web.Response(text=html, content_type="text/html")

    app = web.Application()
    app.router.add_get("/runtime.html", runtime)
    app.router.add_get("/world/{task}/{path:.*}", world_module)
    runner = web.AppRunner(app, access_log=None)
    await runner.setup()
    try:
        await web.TCPSite(runner, "127.0.0.1", 0).start()
        port = runner.addresses[0][1]
        async with async_playwright() as playwright:
            record = partial(
                capture,
                playwright.chromium,
                f"http://127.0.0.1:{port}/runtime.html",
                directory,
                output,
                CATALOG,
            )
            await asyncio.gather(*(record(task) for task in FEATURES))
    finally:
        await runner.cleanup()


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--benchmark",
        required=True,
        type=Path,
        help="Path to the benchmark source checkout",
    )
    parser.add_argument(
        "--output",
        required=True,
        type=Path,
        help="Directory for generated replay frames",
    )
    args = parser.parse_args()
    asyncio.run(run(args.benchmark.resolve(), args.output))
