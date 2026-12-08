import React, {useLayoutEffect, useRef, useState} from 'react';
import {
  AbsoluteFill, Audio, Composition, cancelRender, continueRender, delayRender,
  registerRoot, staticFile, useCurrentFrame,
} from 'remotion';
import {defaultLines, paintFrame} from './scene.js';
import sources from './atlas.json';

let resourcePromise;
function loadPrints() {
  if (!resourcePromise) {
    const atlas = new Image();
    atlas.src = staticFile('paper-details.webp');
    const typeface = new FontFace('CardPrint', 'url(' + JSON.stringify(staticFile('montserrat-semibold.woff2')) + ')', {weight: '600'});
    resourcePromise = Promise.all([atlas.decode(), typeface.load()]).then(() => {
      document.fonts.add(typeface);
      return {atlas, sources};
    });
  }
  return resourcePromise;
}

function PowerCouple({lines}) {
  const frame = useCurrentFrame();
  const canvas = useRef(null);
  const ready = useRef(false);
  const [gate] = useState(() => delayRender('Load the paper atlas and Cyrillic typeface'));
  const [resources, setResources] = useState(null);

  useLayoutEffect(() => {
    let mounted = true;
    loadPrints().then(value => {
      if (mounted) setResources(value);
    }).catch(cancelRender);
    return () => {mounted = false;};
  }, []);

  useLayoutEffect(() => {
    if (!resources || !canvas.current) return;
    paintFrame(canvas.current.getContext('2d'), resources, frame, lines);
    if (!ready.current) {
      ready.current = true;
      continueRender(gate);
    }
  }, [frame, gate, lines, resources]);

  return <AbsoluteFill style={{backgroundColor:'#330008'}}>
    <canvas ref={canvas} width={720} height={1280} style={{width:'100%',height:'100%'}} />
    <Audio src={staticFile('clip-audio.m4a')} />
  </AbsoluteFill>;
}

function Root() {
  return <Composition id="PowerCouple" component={PowerCouple}
    width={720} height={1280} fps={25} durationInFrames={65}
    defaultProps={{lines: defaultLines}} />;
}
registerRoot(Root);
