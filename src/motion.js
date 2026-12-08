// Coordinates use a 360 × 640 camera gate. Each hero sample contains its
// top-left, top-right, bottom-right and bottom-left corner, in that order.
export const heroTrack = [
  [0, 57,570, 289,630, 252,813, 22,745],
  [1, 56,495, 288,548, 257,734, 25,671],
  [2, 55,453, 286,484, 260,683, 25,631],
  [3, 56,417, 286,459, 261,657, 24,605],
  [4, 56,389, 288,432, 260,634, 25,575],
  [5, 54,348, 289,383, 263,584, 26,533],
  [6, 53,333, 290,363, 266,564, 27,517],
  [8, 52,307, 290,334, 269,534, 30,492],
  [10, 50,286, 290,302, 272,503, 31,470],
  [12, 50,277, 288,289, 273,490, 33,460],
  [16, 48,267, 287,269, 279,471, 37,451],
  [20, 47,259, 286,251, 284,453, 41,444],
  [26, 45,248, 286,226, 293,428, 48,433],
  [32, 43,237, 284,201, 300,403, 54,423],
  [38, 42,226, 283,176, 309,377, 62,411],
  [44, 41,215, 281,152, 318,348, 69,399],
  [50, 41,205, 277,123, 326,317, 78,385],
  [54, 41,200, 275,110, 330,301, 82,378],
  [58, 40,182, 273,81, 335,271, 87,358],
  [60, 39,156, 272,48, 337,234, 91,333],
  [62, 39,128, 270,15, 340,201, 93,306],
  [64, 38,87, 268,-33, 346,151, 95,262],
];

export function sample(track, f) {
  const index = track.findIndex(row => row[0] >= f);
  if (index === 0) return track[0].slice(1);
  if (index < 0) return track.at(-1).slice(1);
  const left = track[index - 1], right = track[index];
  const t = (f - left[0]) / (right[0] - left[0]);
  return left.slice(1).map((v, i) => v + (right[i + 1] - v) * t);
}

// Projection progress of the slow rear field, measured against the floating
// central diamond. The first rush and the last lift are deliberately asymmetric.
const travel = [[0,-.36],[1,-.19],[2,0],[4,.29],[6,.51],[8,.69],[10,.82],[12,.9],[16,1],[26,1.25],[42,1.64],[54,1.95],[58,2.11],[60,2.25],[62,2.43],[64,2.68]];
export const depthTime = f => sample(travel,f)[0];
