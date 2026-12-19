<h1 align="center">Robust3R: Degradation-Robust<br>Feed-Forward 3D Reconstruction</h1>

<p align="center">
  <strong>Kai Guan</strong><sup>1,2</sup>,
  <strong>Shuangkang Fang</strong><sup>2</sup>,
  <strong>Pengfei Wang</strong><sup>1</sup>,
  <strong>Wentao Zhu</strong><sup>2,*</sup>,
  <strong>Lei Zhang</strong><sup>1,*</sup>
  <br>
  <sup>1</sup> The Hong Kong Polytechnic University &nbsp;·&nbsp;
  <sup>2</sup> Eastern Institute of Technology, Ningbo
  <br>
  <sub>* Corresponding authors</sub>
</p>

<p align="center">
  <a href="https://ka1guan.github.io/Robust3R/"><img src="https://img.shields.io/badge/Project_Page-941933?style=flat&amp;logo=googlechrome&amp;logoColor=white" alt="Project Website"></a>
  <a href="https://ka1guan.github.io/Robust3R/#demo"><img src="https://img.shields.io/badge/Interactive_Demo-0f766e?style=flat&amp;logo=threedotjs&amp;logoColor=white" alt="Interactive Demo"></a>
  <a href="https://ka1guan.github.io/Robust3R/#results"><img src="https://img.shields.io/badge/Results-334155?style=flat&amp;logo=chartdotjs&amp;logoColor=white" alt="Results"></a>
  <a href="#citation"><img src="https://img.shields.io/badge/Citation-855812?style=flat&amp;logo=latex&amp;logoColor=white" alt="Citation"></a>
</p>

> **TL;DR.** Robust3R reduces camera drift and reconstructs coherent 3D surfaces under real-world degradations while maintaining comparable accuracy on clean videos.

## Overview

Robust3R combines video restoration and 3D reconstruction to recover camera motion, dense scene geometry, and restored frames from a degraded video in a single forward pass.

<p align="center">
  <img src="assets/method.png" width="100%" alt="The three training stages and the single-pass inference path of Robust3R.">
</p>

## TODO

- [ ] Release model weights and inference instructions.
- [ ] Release evaluation code and results.
- [ ] Release training code and data preparation instructions.

## Citation

The year and arXiv ID are placeholders until the preprint is available.

```bibtex
@misc{guanRobust3R,
  title = {{Robust3R}: Degradation-Robust Feed-Forward 3D Reconstruction},
  author = {Guan, Kai and Fang, Shuangkang and Wang, Pengfei and
            Zhu, Wentao and Zhang, Lei},
  year = {YYYY},
  eprint = {YYMM.NNNNN},
  archivePrefix = {arXiv},
  primaryClass = {cs.CV}
}
```

## Acknowledgments

Robust3R builds on [Pi3](https://github.com/yyfz/Pi3) for geometry and SparkVSR for video restoration.
