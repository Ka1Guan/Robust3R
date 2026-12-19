<div align="center">

# Robust3R

**Degradation-Robust Feed-Forward 3D Reconstruction**

Kai Guan<sup>1,2</sup> · Shuangkang Fang<sup>2</sup> · Pengfei Wang<sup>1</sup> · Wentao Zhu<sup>2,&#42;</sup> · Lei Zhang<sup>1,&#42;</sup>

<sup>1</sup> The Hong Kong Polytechnic University &nbsp;&nbsp; <sup>2</sup> Eastern Institute of Technology, Ningbo<br>
<sup>&#42;</sup> Corresponding authors

[Project Website](https://ka1guan.github.io/Robust3R/)

</div>

**TL;DR.** Robust3R reduces camera drift and reconstructs coherent 3D surfaces even under unknown combinations of blur, noise, and compression artifacts. On clean videos, the same model achieves accuracy comparable to pretrained Pi3.

Robust3R jointly recovers camera motion, dense scene geometry, and restored video from degraded input frames in a single forward pass. It couples a Pi3-based geometry backbone with video-restoration features, and learns from paired clean and degraded videos without ground-truth camera poses or depth.

The method has three progressive stages. **Cross-Quality Camera Distillation (CQCD)** transfers cross-view camera relations from clean inputs. **Restoration-Guided Depth Distillation (RGDD)** brings restoration features into geometric decoding to recover fine-grained structure. **Geometry-Guided Appearance Restoration (GGAR)** feeds confidence-aware geometry back into the restoration branch for geometry-consistent appearance.

## TODO

- [ ] Release the paper and citation.
- [ ] Release model weights and inference instructions.
- [ ] Release evaluation code and results.
- [ ] Release training code and data preparation instructions.

## Acknowledgments

Robust3R builds on [Pi3](https://github.com/yyfz/Pi3) for geometry and SparkVSR for video restoration.
