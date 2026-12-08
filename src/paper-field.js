// Pose tuples are [centre x, centre y, clockwise angle, width scale, height scale].
// Four poses correspond to frames 2, 16, 42 and 64.
import {depthTime} from './motion.js';

const leaves = [
  ['square',     [22,182,0], [24,129,0], [24,110,-4], [25,70,-5]],
  ['petal',      [31,115,-5], [29,61,0], [31,42,-18], [32,0,-26]],
  ['sliver',     [196,183,8], [197,125,0], [197,105,3], [198,65,4]],
  ['farLeft',    [13,252,0], [5,195,-4], [-4,166,-13], [-11,115,-22]],
  ['farRight',   [346,341,0], [351,266,-7], [356,226,-11], [364,160,-18]],
  ['littleBack', [282,366,1,.95,.79], [288,299,2,.94,.87], [290,275,-4,.97,.94], [289,229,0]],
  ['edge',       [32,325,2,.86,.88], [29,270,4,.92,.92], [29,249,0], [27,206,0]],
  ['aerial',     [46,414,-22], [48,354,-16], [46,330,-5], [40,281,0]],
  ['lowLeaf',    [212,445,10,.91,.7], [214,392,9,.96,.86], [213,362,2], [212,308,0]],
  ['backTilt',   [296,497,14,1.03,.98], [298,419,10], [302,385,2], [302,319,0]],
  ['edgeBack',   [341,610,12], [340,544,14], [340,502,9], [341,435,0]],
  ['bottomBack', [109,696,-9,.94,.9], [99,611,2], [98,575,0], [89,512,-4]],
  ['bar',        [94,724,1], [91,666,4], [85,629,2], [81,583,0]],
  ['tablet',     [135,249,0], [137,180,5,1.2,1], [137,151,7,1.4,1], [136,91,10,1.65,1]],
  ['leaf',       [141,308,0], [142,238,-3], [144,205,8], [146,146,16]],
  ['diamond',    [145,385,0], [139,291,11], [141,252,20], [144,176,32]],
  ['ivory',      [126,166,7,1,.94], [126,76,0], [122,37,-13,1,.99], [122,-48,-27,1.02,1]],
];

const poses = [0,1,1.64,2.68];
function poseAt(row, t) {
  const i=t<=1 ? 0 : t<=1.64 ? 1 : 2;
  const a=row[i], b=row[i+1], progress=(t-poses[i])/(poses[i+1]-poses[i]);
  return [0,1,2,3,4].map((k) => {
    const av=a[k] ?? 1, bv=b[k] ?? 1;
    return av+(bv-av)*progress;
  });
}

function printLeaf(ctx, atlas, sources, [id,...poses], t) {
  const [x,y,angle,sx,sy]=poseAt(poses,t);
  const [u,v,w,h]=sources[id];
  ctx.save();
  ctx.translate(x,y);
  ctx.rotate(angle*Math.PI/180);
  ctx.scale(sx,sy);
  ctx.drawImage(atlas,u,v,w,h,-w/4,-h/4,w/2,h/2);
  ctx.restore();
}

// The larger moving faces need independent illumination and legible print.
// Each one uses the same paper plane as the main question.
const otherFaces = [
  {kind:'muted', blur:3.2, tint:'#b9aaa4', poses:[[308,20,40,78,127],[306,-49,56,80,121],[299,-79,63,74,134],[291,-133,77,73,132]]},
  {kind:'plain', blur:1.9, tint:'#d7cbc6', poses:[[271,113,-44,79,62],[264,43,-46,81,59],[263,13,-51,92,56],[260,-50,-59,97,55]]},
  {kind:'muted', blur:3.4, tint:'#baaaa7', poses:[[316,211,91,112,72],[316,125,91,103,74],[318,79,87,99,74],[321,-6,83,101,72]]},
  {kind:'plain', blur:3.4, tint:'#c9b7b3', poses:[[276,248,30,51,85],[275,174,23,48,90],[278,144,18,52,86],[283,92,19,50,82]]},
  {kind:'plain', blur:2.8, tint:'#928679', poses:[[7,78,86,154,47],[6,-37,82,123,45],[2,-101,77,120,46],[2,-188,67,119,43]]},
  {kind:'plain', blur:2.6, tint:'#eee9e6', poses:[[165,489,87,71,37],[162,414,83,68,40],[154,429,87,61,46],[134,246,84,58,43]]},
  {kind:'muted', blur:3.4, tint:'#c6bdb9', poses:[[146,539,-1,72,57],[148,486,0,78,61],[144,458,-1,83,57],[138,399,0,84,65]]},
  {kind:'muted', blur:2.6, tint:'#9e8f88', poses:[[289,642,15,87,98],[288,580,14,85,95],[287,536,1,80,84],[285,460,-15,88,85]]},
  {kind:'muted', blur:2.6, tint:'#c2b9b6', poses:[[50,623,-54,139,79],[52,556,-53,137,82],[53,494,-53,141,81],[56,406,-53,144,88]]},
  {kind:'question', blur:1.45, tint:'#d6cfcc', poses:[[208,738,65,162,115],[210,657,71,158,111],[224,588,55,160,111],[221,488,42,163,116]]},
  {kind:'muted', blur:1.9, tint:'#bbaea7', poses:[[202,840,-7,258,102],[206,800,-6,257,103],[205,740,-6,264,103],[205,644,-5,264,102]]},
];

export function drawField(ctx, resources, f, plane) {
  const t=depthTime(f);
  for (const face of otherFaces.slice(0,6)) drawFace(face);
  for (const leaf of leaves) printLeaf(ctx,resources.atlas,resources.sources,leaf,t);
  for (const face of otherFaces.slice(6)) drawFace(face);

  // A narrow ornamental back passes in front of the upper-right group.
  const diagonal=poseAt([[296,235,29,204,30],[302,58,32,193,26],[326,3,37,194,30],[342,-89,45,196,30]],t);
  const [cx,cy,angle,width,thickness]=diagonal;
  ctx.save();ctx.translate(cx,cy);ctx.rotate(angle*Math.PI/180);
  ctx.transform(1,0,1.58,1,0,0);
  ctx.filter='blur('+(t<.4 ? 2.5 : .85)+'px)';
  ctx.fillStyle='#d9ceca';ctx.beginPath();
  ctx.roundRect(-width/2,-thickness/2,width,thickness,2.2);ctx.fill();ctx.clip();
  ctx.drawImage(resources.atlas,...resources.sources.backPrint,
    -width/2+1,-thickness/2+1,width-2,thickness-2);
  ctx.restore();
  // Edge of a card seen almost edge-on behind that print.
  const edge=poseAt([[200,171,-36,118,7],[195,45,-39,113,6],[193,-4,-47,113,6],[185,-85,-56,119,6]],t);
  plane(ctx,edge,'#bca7a2','plain',1.6);
  function drawFace({poses,tint,kind,blur}) {
    plane(ctx,poseAt(poses,t),tint,kind,blur);
  }
}
