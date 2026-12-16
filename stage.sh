#!/bin/bash
# stage.sh <project> : expose projects/<project>/ audio + assets to Remotion's public/<project>/ (staticFile paths)
set -e; mkdir -p public; rm -rf "public/$1"; cp -r "projects/$1" "public/$1"
