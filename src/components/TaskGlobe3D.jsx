import React, { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { Plus, Minus, RotateCcw } from "lucide-react";

const DISC_COLORS = {
  Mechanics: "#f5b841",
  Optics: "#38bdf8",
  Electromagnetism: "#34d399",
  Thermodynamics: "#fb7185",
  "Modern Physics": "#a78bfa",
};

export default function TaskGlobe3D({ data, onSelectLab }) {
  const mountRef = useRef(null);
  const rotRef = useRef({ rx: 0.22, ry: 0.4, drag: false, lx: 0, ly: 0, zoom: 10.2, auto: true });
  const hoverCbRef = useRef(null);
  const clickCbRef = useRef(null);

  const [activeGroup, setActiveGroup] = useState(null);
  const [hoveredLab, setHoveredLab] = useState(null);
  const [webgl, setWebgl] = useState(true);
  const [nearby, setNearby] = useState(false);
  const sectionRef = useRef(null);
  const selectedRef = useRef(null);
  const dotsRef = useRef([]);

  useEffect(() => {
    const el = sectionRef.current;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setNearby(true);
          observer.disconnect();
        }
      },
      { rootMargin: "360px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    selectedRef.current = activeGroup;
    setHoveredLab(null);
    for (const dot of dotsRef.current) {
      dot.material.opacity =
        !activeGroup || dot.userData.lab.discipline === activeGroup ? 0.96 : 0.12;
    }
  }, [activeGroup]);

  hoverCbRef.current = setHoveredLab;
  clickCbRef.current = onSelectLab;

  const visibleLabs = data.labs;
  const legendItems = useMemo(
    () =>
      Object.entries(data.disciplines).map(([label, count]) => ({
        key: label,
        label,
        count,
        color: DISC_COLORS[label],
      })),
    [data.disciplines],
  );

  useEffect(() => {
    const el = mountRef.current;
    if (!el || !nearby) return;

    const w = el.clientWidth || 720;
    const h = el.clientHeight || 520;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, w / h, 0.1, 100);
    camera.position.z = rotRef.current.zoom;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      setWebgl(false);
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(w, h, false);
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    renderer.domElement.style.display = "block";
    el.innerHTML = "";
    el.appendChild(renderer.domElement);

    const root = new THREE.Group();
    scene.add(root);

    // Orbital rings mark the bounds of the task globe.
    const wireMat = new THREE.LineBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.14,
    });
    const R = 2.6;
    for (let r = 0; r < 5; r++) {
      const pts = [];
      const tilt = (r / 5) * Math.PI;
      for (let i = 0; i <= 96; i++) {
        const a = (i / 96) * Math.PI * 2;
        pts.push(
          new THREE.Vector3(
            Math.cos(a) * R,
            Math.sin(a) * Math.cos(tilt) * R,
            Math.sin(a) * Math.sin(tilt) * R,
          ),
        );
      }
      root.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), wireMat));
    }

    // Group labs by cluster axis on sphere so related labs form visible neighborhoods
    const groups = Object.keys(DISC_COLORS);
    const meshes = [];
    const sphereGeo = new THREE.SphereGeometry(0.088, 16, 16);
    const hitGeo = new THREE.SphereGeometry(0.18, 10, 10);
    const hitMaterial = new THREE.MeshBasicMaterial({ visible: false });

    const N = visibleLabs.length;
    const goldenAngle = Math.PI * (3 - Math.sqrt(5));

    // Order labs by cluster so Fibonacci ordering produces smooth regional bands
    const ordered = [...visibleLabs].sort((a, b) => {
      const ka = a.discipline;
      const kb = b.discipline;
      return groups.indexOf(ka) - groups.indexOf(kb) || a.id.localeCompare(b.id);
    });

    ordered.forEach((lab, i) => {
      const t = (i + 0.5) / N;
      const y = 1 - 2 * t;
      const rad = Math.sqrt(Math.max(0, 1 - y * y));
      const theta = i * goldenAngle;

      const gk = lab.discipline;
      const colHex = DISC_COLORS[gk];
      const dimmed = selectedRef.current && selectedRef.current !== gk;

      const mat = new THREE.MeshBasicMaterial({
        color: colHex,
        transparent: true,
        opacity: dimmed ? 0.16 : 0.96,
      });
      const dot = new THREE.Mesh(sphereGeo, mat);
      dot.position.set(Math.cos(theta) * rad * R, y * R, Math.sin(theta) * rad * R);
      dot.userData = { lab };
      root.add(dot);
      meshes.push(dot);

      // Larger invisible hit helper
      const hit = new THREE.Mesh(hitGeo, hitMaterial);
      hit.position.copy(dot.position);
      hit.userData = { lab };
      root.add(hit);
    });

    dotsRef.current = meshes;

    // Ambient star dust on shell
    const dustCount = 260;
    const dPos = new Float32Array(dustCount * 3);
    for (let i = 0; i < dustCount; i++) {
      const u = Math.random();
      const v = Math.random();
      const th = u * 2 * Math.PI;
      const ph = Math.acos(2 * v - 1);
      const rr = R * (0.94 + Math.random() * 0.14);
      dPos[i * 3] = rr * Math.sin(ph) * Math.cos(th);
      dPos[i * 3 + 1] = rr * Math.cos(ph);
      dPos[i * 3 + 2] = rr * Math.sin(ph) * Math.sin(th);
    }
    const dGeo = new THREE.BufferGeometry();
    dGeo.setAttribute("position", new THREE.BufferAttribute(dPos, 3));
    root.add(
      new THREE.Points(
        dGeo,
        new THREE.PointsMaterial({ color: 0x94a3b8, size: 0.04, transparent: true, opacity: 0.5 }),
      ),
    );

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let movedDist = 0;

    const pick = (clientX, clientY) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(root.children, false);
      const hit = hits.find(
        (h) =>
          h.object.userData?.lab &&
          (!selectedRef.current || h.object.userData.lab.discipline === selectedRef.current),
      );
      return hit ? hit.object.userData.lab : null;
    };

    const onDown = (e) => {
      rotRef.current.drag = true;
      rotRef.current.auto = false;
      rotRef.current.lx = e.clientX;
      rotRef.current.ly = e.clientY;
      movedDist = 0;
    };
    const onMove = (e) => {
      if (rotRef.current.drag) {
        const dx = e.clientX - rotRef.current.lx;
        const dy = e.clientY - rotRef.current.ly;
        movedDist += Math.hypot(dx, dy);
        rotRef.current.ry += dx * 0.0065;
        rotRef.current.rx = Math.max(-1.3, Math.min(1.3, rotRef.current.rx + dy * 0.0065));
        rotRef.current.lx = e.clientX;
        rotRef.current.ly = e.clientY;
      } else {
        const lab = pick(e.clientX, e.clientY);
        renderer.domElement.style.cursor = lab ? "pointer" : "grab";
        hoverCbRef.current?.(lab);
      }
    };
    const onUp = (e) => {
      const wasClick = movedDist < 6;
      rotRef.current.drag = false;
      if (wasClick) {
        const lab = pick(e.clientX, e.clientY);
        if (lab) clickCbRef.current?.(lab);
      }
    };
    const onLeave = () => {
      rotRef.current.drag = false;
      hoverCbRef.current?.(null);
    };

    const dom = renderer.domElement;
    dom.addEventListener("pointerdown", onDown);
    dom.addEventListener("pointermove", onMove);
    dom.addEventListener("pointerup", onUp);
    dom.addEventListener("pointerleave", onLeave);

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let rafId = 0;
    const animate = () => {
      rafId = requestAnimationFrame(animate);
      if (rotRef.current.auto && !rotRef.current.drag && !reduceMotion.matches) {
        rotRef.current.ry += 0.0022;
      }
      root.rotation.y = rotRef.current.ry;
      root.rotation.x = rotRef.current.rx;
      camera.position.z += (rotRef.current.zoom - camera.position.z) * 0.14;
      renderer.render(scene, camera);
    };
    const visibility = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(rafId);
      if (entry.isIntersecting) animate();
    });
    visibility.observe(el);

    const onResize = () => {
      const nw = el.clientWidth || 720;
      const nh = el.clientHeight || 500;
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh, false);
    };
    window.addEventListener("resize", onResize);
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(onResize) : null;
    ro?.observe(el);

    return () => {
      cancelAnimationFrame(rafId);
      ro?.disconnect();
      visibility.disconnect();
      window.removeEventListener("resize", onResize);
      dom.removeEventListener("pointerdown", onDown);
      dom.removeEventListener("pointermove", onMove);
      dom.removeEventListener("pointerup", onUp);
      dom.removeEventListener("pointerleave", onLeave);
      sphereGeo.dispose();
      hitGeo.dispose();
      wireMat.dispose();
      hitMaterial.dispose();
      root.children.filter((child) => child.isLine).forEach((line) => line.geometry.dispose());
      root.children
        .filter((child) => child.isPoints)
        .forEach((points) => points.material.dispose());
      dGeo.dispose();
      meshes.forEach((m) => m.material.dispose());
      dotsRef.current = [];
      renderer.dispose();
      renderer.forceContextLoss();
      dom.remove();
    };
  }, [visibleLabs, nearby]);

  const zoomBy = (delta) => {
    rotRef.current.zoom = Math.max(5.2, Math.min(13.5, rotRef.current.zoom + delta));
  };

  const resetView = () => {
    rotRef.current.rx = 0.22;
    rotRef.current.ry = 0.4;
    rotRef.current.zoom = 10.2;
    rotRef.current.auto = true;
    setActiveGroup(null);
  };

  return (
    <section id="globe" className="section" ref={sectionRef}>
      <div className="container">
        <h2 className="section-title">Explore the {visibleLabs.length} laboratories</h2>
        <div className="globe-intro">
          <p className="section-sub">
            {webgl
              ? "Each point is an experiment. Drag to rotate the globe or select a point to open its laboratory."
              : "Explore the five disciplines in the paper’s distribution figure or search the catalog below."}
          </p>
          <a className="text-link" href="media/figures/task-distribution.webp">
            View task distribution ↗
          </a>
        </div>
        <div className="grid-globe globe-panel">
          <div className="globe-side">
            <div>
              <p className="globe-label">{webgl ? "Highlight a discipline" : "Disciplines"}</p>
              <div className="globe-legend">
                {legendItems.map((it) => (
                  <button
                    key={it.key}
                    type="button"
                    aria-pressed={activeGroup === it.key}
                    disabled={!webgl}
                    onClick={() => setActiveGroup(activeGroup === it.key ? null : it.key)}
                  >
                    <i style={{ background: it.color }} aria-hidden="true" />
                    <span>{it.label}</span>
                    <small>{it.count}</small>
                  </button>
                ))}
              </div>
            </div>
            {hoveredLab && (
              <div className="globe-preview">
                <img src={hoveredLab.thumb} alt="" />
                <strong>{hoveredLab.title}</strong>
              </div>
            )}
          </div>
          <div className="globe-view">
            {webgl ? (
              <div ref={mountRef} className="globe-canvas" />
            ) : (
              <img
                className="globe-fallback"
                src="media/figures/task-distribution.webp"
                alt="Distribution of 110 experiments across five disciplines."
              />
            )}
            {webgl && (
              <div className="globe-controls">
                <button type="button" aria-label="Zoom in" onClick={() => zoomBy(-1.1)}>
                  <Plus size={15} />
                </button>
                <button type="button" aria-label="Zoom out" onClick={() => zoomBy(1.1)}>
                  <Minus size={15} />
                </button>
                <button type="button" onClick={resetView}>
                  <RotateCcw size={14} /> Reset view
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
