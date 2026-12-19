<div align="center">

# Robust3R

**Degradation-Robust Feed-Forward 3D Reconstruction**

Kai Guan<sup>1,2</sup> · Shuangkang Fang<sup>2</sup> · Pengfei Wang<sup>1</sup> · Wentao Zhu<sup>2,&#42;</sup> · Lei Zhang<sup>1,&#42;</sup>

<sup>1</sup> The Hong Kong Polytechnic University &nbsp;&nbsp; <sup>2</sup> Eastern Institute of Technology, Ningbo<br>
<sup>&#42;</sup> Corresponding authors

[Project Website](https://ka1guan.github.io/Robust3R/) · [Interactive Demo](https://ka1guan.github.io/Robust3R/#demo) · [Results](https://ka1guan.github.io/Robust3R/#results) · [Citation](#citation)

</div>

**TL;DR.** Robust3R reduces camera drift and reconstructs coherent 3D surfaces under real-world degradations while maintaining comparable accuracy on clean videos.

## Overview

Robust3R combines video restoration and 3D reconstruction to recover camera motion, dense scene geometry, and restored frames from a degraded video in a single forward pass.

![The three training stages and the single-pass inference path of Robust3R.](assets/method.png)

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
