<div align="center">

# Robust3R

**Degradation-Robust Feed-Forward 3D Reconstruction**

Kai Guan<sup>1,2</sup> · Shuangkang Fang<sup>2</sup> · Pengfei Wang<sup>1</sup> · Wentao Zhu<sup>2,&#42;</sup> · Lei Zhang<sup>1,&#42;</sup>

<sup>1</sup> The Hong Kong Polytechnic University &nbsp;&nbsp; <sup>2</sup> Eastern Institute of Technology, Ningbo<br>
<sup>&#42;</sup> Corresponding authors

[Project Website](https://ka1guan.github.io/Robust3R/) · [Interactive Demo](https://ka1guan.github.io/Robust3R/#demo) · [Results](#results) · [Citation](#citation)

</div>

**TL;DR.** Robust3R reduces camera drift and reconstructs coherent 3D surfaces under real-world degradations while maintaining comparable accuracy on clean videos.

![Robust3R recovers the room geometry and camera trajectory from degraded video frames.](assets/teaser.png)

## Abstract

Feed-forward 3D reconstruction models can efficiently recover camera motion and dense scene geometry, but their predictions deteriorate substantially when videos undergo unknown compound degradations. Fine-tuning on degraded data can impair performance on clean inputs, whereas restoration-based pre-processing often introduces artifacts into multi-view geometric reasoning. We present Robust3R, a framework that integrates pretrained geometric foundation models with video restoration priors to achieve resilient reconstruction while preserving clean-scene performance.

Robust3R operates through three progressive stages: (1) Cross-Quality Camera Distillation transfers camera representations and relative motion from a frozen clean teacher, restoring the cross-view consistency disrupted by degradations; (2) Restoration-Guided Depth Distillation further injects multi-level spatiotemporal restoration features into geometric decoding, complementing these global relations with fine-grained surface geometry; and (3) Geometry-Guided Appearance Restoration uses the recovered geometry and its confidence to refine restoration latents, providing geometry-consistent appearance for colored 3D reconstruction.

Robust3R requires neither ground-truth camera poses nor depth annotations during training. At inference, it jointly recovers camera motion, dense scene geometry, and a restored video sequence from a degraded video in a single forward pass. Experiments across synthetic and real-world degradations demonstrate Robust3R’s robust reconstruction performance under varying degradation severities. The source code and pretrained model will be released.

## Method

![The three training stages and the single-pass inference path of Robust3R.](assets/method.png)

1. **Cross-Quality Camera Distillation (CQCD)** transfers cross-view camera relations from a frozen teacher that processes clean videos.
2. **Restoration-Guided Depth Distillation (RGDD)** brings restoration features into the geometry decoder to recover fine surface details.
3. **Geometry-Guided Appearance Restoration (GGAR)** uses the reconstructed geometry and its confidence to refine the colors of the 3D scene.

## Results

Robust3R after Stage II on degraded (LQ) and clean (HQ) inputs, from supplementary Tables S16–S19. Lower values indicate smaller errors in camera trajectories (ATE) and video depth (AbsRel).

| Dataset | LQ ATE ↓ | LQ AbsRel ↓ | HQ ATE ↓ | HQ AbsRel ↓ |
| :--- | ---: | ---: | ---: | ---: |
| ScanNet (Seen) | 0.0573 | 0.0580 | 0.0308 | 0.0189 |
| KITTI | 0.6481 | 0.1798 | 0.3471 | 0.0678 |
| Sintel | 0.2770 | 0.3822 | 0.1154 | 0.1979 |
| TUM-dynamics | 0.0298 | 0.1206 | 0.0150 | 0.0492 |

[Compare all methods on the project website](https://ka1guan.github.io/Robust3R/#results)

## TODO

- [ ] Post the paper on arXiv and update the citation.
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
