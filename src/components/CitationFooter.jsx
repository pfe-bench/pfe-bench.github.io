import React from "react";
export default function CitationFooter() {
  return (
    <footer id="paper" className="paper-footer">
      <div className="container">
        <p className="eyebrow">Manuscript</p>
        <h2 className="display">
          Physics First Exam: Can Frontier Agents Complete Foundational Physics Experiments?
        </h2>
        <p className="authors">
          Zhengzhou Cai<sup>1,*</sup>, Yuxin Chen<sup>2,3,*,†</sup>, Jiazhou Xu<sup>1</sup>, Shugui
          Liu<sup>1</sup>, Rui Wang<sup>1</sup>, Xierui Song<sup>3</sup>, Xiangnan He<sup>1</sup>,
          Xiang Wang<sup>1</sup>, An Zhang<sup>1,†</sup>, and Tat-Seng Chua<sup>2</sup>
        </p>
        <p>
          <sup>1</sup> University of Science and Technology of China · <sup>2</sup> National
          University of Singapore · <sup>3</sup> ArkEvo Lab
        </p>
        <p className="author-notes">* Equal contribution · † Corresponding authors</p>
        <div className="hero-actions" style={{ marginTop: "1.1rem" }}>
          <a
            className="btn btn-primary"
            href="https://github.com/conctsai/pfe-bench/blob/main/Physics_First_Exam.pdf"
          >
            Paper (PDF)
          </a>
          <a className="btn" href="https://github.com/conctsai/pfe-bench">
            GitHub
          </a>
          <a className="btn" href="https://huggingface.co/datasets/conctsai/pfe-bench">
            Hugging Face
          </a>
        </div>
      </div>
    </footer>
  );
}
