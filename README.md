# CBVVD: Court-scale Basketball Volumetric Video Dataset

[Project website](https://kota-yata.github.io/cbvvd/) · [Watch the GZ replay](https://kota-yata.github.io/cbvvd/media/cbvvd/gz-follow.mp4?v=24) · [Citation](#citation)

CBVVD captures three basketball plays as **2,880 colored point clouds at 60 fps**. Each sequence follows ten players and the ball on a 28 × 15 m court. Synchronized position files let researchers track the action across the court and evaluate point cloud compression, viewport prediction, and streaming.

| GZ | DG | Long360 |
| :--- | :--- | :--- |
| ![GZ players advancing toward the basket](media/cbvvd/gz.jpg) | ![DG players spread around the three-point line](media/cbvvd/dg.jpg) | ![Long360 players moving across midcourt](media/cbvvd/long360.jpg) |
| ![GZ trajectories](media/cbvvd/gz-tracks.svg) | ![DG trajectories](media/cbvvd/dg-tracks.svg) | ![Long360 trajectories](media/cbvvd/long360-tracks.svg) |
| 10 s · 600 frames · 11.98 GB | 10 s · 600 frames · 12.67 GB | 28 s · 1,680 frames · 37.36 GB |
| Play crosses midcourt. | Play stays mostly near one basket. | Play reaches both ends of the court. |

Blue lines show the players’ paths and orange lines trace the ball. Gaps indicate missing positions. The 24-camera point clouds average 1,435,539 points per frame and occupy 62.02 GB in uncompressed binary PLY files. Sizes use decimal GB and the total is calculated before rounding.

## Availability

The [project website](https://kota-yata.github.io/cbvvd/) includes a ball-following replay and previews of all three sequences. **The full CBVVD dataset is not yet available for download.** The layout below describes the planned dataset package.

## Dataset layout

```text
CBVVD/
├── GZ/
│   ├── PointClouds/
│   │   ├── frame_000000.ply
│   │   ├── …
│   │   └── frame_000599.ply
│   └── Metadata/
│       ├── player_positions.csv
│       └── ball_positions.csv
├── DG/
│   ├── PointClouds/
│   └── Metadata/
├── Long360/
│   ├── PointClouds/
│   └── Metadata/
├── Court/
│   └── court.glb
├── README.md
└── LICENSE
```

All three sequences use the same file formats and share one court model.

| File | Contents |
| --- | --- |
| `PointClouds/frame_XXXXXX.ply` | One binary little-endian point cloud per frame. Each vertex stores `x, y, z` as 32-bit floats in metres and `red, green, blue` as 8-bit sRGB values. |
| `Metadata/player_positions.csv` | One row per player per frame, with columns `frame,player_id,x,y,z,valid`. The position is the avatar’s pelvis. Player IDs are local to each sequence. |
| `Metadata/ball_positions.csv` | One row per frame, with columns `frame,x,y,z,valid`. The position is the ball center. |
| `Court/court.glb` | The static floor, markings, baskets, and supports in glTF binary format. |

## Aligning the video, positions, and court

**Time.** Each sequence starts at frame 0. Frame `i` corresponds to `i / 60` seconds. Use the same frame number in the PLY filename and the two CSV files.

**Missing positions.** A row with `valid=1` contains an available position, which may be interpolated. A row with `valid=0` has empty coordinate fields. Skip that position when rendering and keep the frame index unchanged.

**Coordinates.** The PLY and CSV files use a left-handed coordinate system in metres. The origin is the midpoint of one baseline. The x-axis runs along the court from 0 to 28 m, the y-axis spans its width from −7.5 to 7.5 m, and z points upward. To align points with `court.glb`, map `(x, y, z)` to glTF coordinates `(x, z, y)`.

For example, at **5.00 seconds in GZ**, load `GZ/PointClouds/frame_000300.ply` and select rows with `frame=300` in both CSV files. The ball center is approximately `(7.338, 6.229, 1.213)` m in court coordinates. Place it at `(7.338, 1.213, 6.229)` m in the glTF scene.

## How the point clouds are generated

We estimate player poses and track the ball in synchronized multiview recordings from [VRU Basketball](https://huggingface.co/datasets/BestWJH/VRU_Basketball/tree/8592b0ddd27938e2c12dbd592fca2ecca54dec38) by AVS-VRU and BestWJH. We reconstruct 3D motion from simultaneous views, interpolate short gaps, and animate ten avatars in Unreal Engine. The game footage determines the motion. The replay supplies the visible surfaces and colors.

The 24 fixed virtual cameras render aligned color and depth images at 2048 × 1080 pixels. We compare each depth map with a rendering of the empty court and retain pixels more than 5 mm in front of the background. Each retained pixel contributes one 3D point. We combine all 24 views without voxel downsampling, so the same surface can contribute samples from several cameras.

## Citation

```bibtex
@misc{yatagai2026cbvvd,
  title = {{CBVVD}: Court-scale Basketball Volumetric Video Dataset},
  author = {Yatagai, Kota and Matsuya, Takeshi and Nakamura, Osamu},
  year = {2026},
  url = {https://kota-yata.github.io/cbvvd/}
}
```
