/** dnd-kit modifier：拖曳時只允許上下移動 */
export const restrictToVerticalAxis = ({ transform }) => ({ ...transform, x: 0 })
