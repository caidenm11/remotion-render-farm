# remotion-render-farm

Renders Remotion videos on free GitHub Actions runners. Public repo = unlimited minutes.

`render.yml` (workflow_dispatch): **plan** reads the composition length with `remotion compositions`
and splits it into frame ranges, **chunk** (matrix) renders each range silent with `--frames=a-b --muted`,
**join** stream-copies the parts together and muxes `projects/<project>/mix.wav` once (no seam clicks).
Output: artifact `<project>` (mp4, 7 days).

Inputs: `project` (folder in `projects/`), `composition` (default `Reel`), `chunks` (6), `props` (`props.json`),
`entry` (`src/index.ts`), `concurrency` (2).

## Layout
- `src/` Remotion code (copy of the take-home project). `public/fonts`, `public/logos` shared assets.
- `projects/<slug>/` one piece: `props.json` + `mix.wav` (+ any images it needs). `stage.sh` copies it to
  `public/<slug>/` before rendering so `staticFile('<slug>/...')` resolves.

## Public data only
Only public numbers (BLS, H-1B LCA, Job Bank, rent medians), our VO/music, and fonts (OFL) go here.
Never commit job-bot data, applications, resumes, raw postings, secrets or `.env` files.

Local driver: `~/agent-work/take-home/farm.sh` (not in this repo).
