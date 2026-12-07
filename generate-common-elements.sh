#!/usr/bin/env bash
set -e

OUTPUT="common-elements.js"

HTML_ELEMENTS=(
    a article aside b blockquote br button canvas caption code col colgroup div
    footer form h1 h2 h3 h4 h5 h6 header i img input label main nav output p
    pre section span table textarea tbody td tfoot th thead title tr u
)

SVG_ELEMENTS=(path rect svg g)

{
    echo "import { element, elementNS } from './evince.js';"
    echo
    
    for name in "${HTML_ELEMENTS[@]}"; do
        echo "export const $name = (...slots) => element('$name', ...slots);"
    done
    
    echo
    
    for name in "${SVG_ELEMENTS[@]}"; do
        echo "export const $name = (...slots) => elementNS('http://www.w3.org/2000/svg', '$name', ...slots);"
    done
} > "$OUTPUT"

echo "Generated $OUTPUT"
