/**
 * Node library — all available node definitions organised by category.
 * Each definition describes the template for creating a new instance.
 */

export const NODE_CATEGORIES = ['Inputs', 'Geometry', 'Transform', 'Math', 'Other', 'Building']

export const NODE_LIBRARY = {
  Inputs: [
    {
      type: 'Number',
      title: 'Number',
      ports: [
        { role: 'output', name: 'value', type: 'Number' },
      ],
      defaultValues: { value: '0' },
    },
    {
      type: '3DPoint',
      title: '3D Point',
      ports: [
        { role: 'output', name: 'point_3d', type: 'Point' },
      ],
      defaultValues: { point_3d: '(0,0,0)' },
    },
    {
      type: 'Board',
      title: 'Board',
      ports: [
        { role: 'input',  name: 'geometry', type: 'Geometry' },
        { role: 'output', name: 'output',   type: 'Board' },
      ],
    },
    {
      type: 'NumberSlider',
      title: 'Number Slider',
      ports: [
        { role: 'output', name: 'value', type: 'Number' },
      ],
      defaultValues: { value: '50' },
      slider: { min: 0, max: 100, step: 1 },
    },
  ],

  Geometry: [
    {
      type: 'Cuboid',
      title: 'Cuboid',
      ports: [
        { role: 'input',  name: 'corner_point', type: 'Point' },
        { role: 'input',  name: 'width',        type: 'Number' },
        { role: 'input',  name: 'length',       type: 'Number' },
        { role: 'input',  name: 'height',       type: 'Number' },
        { role: 'output', name: 'cuboid_by_lengths_mesh', type: 'Cuboid' },
      ],
      defaultValues: { width: '10', length: '10', height: '10' },
    },
    {
      type: 'Polyline',
      title: 'Polyline',
      ports: [
        { role: 'input',  name: 'point_list', type: 'Array' },
        { role: 'input',  name: 'close',      type: 'Boolean' },
        { role: 'output', name: 'polyline',   type: 'Geometry' },
      ],
    },
    {
      type: 'Offset',
      title: 'Offset',
      ports: [
        { role: 'input',  name: 'geometry',        type: 'Geometry' },
        { role: 'input',  name: 'distance',        type: 'Number' },
        { role: 'output', name: 'offset_geometry', type: 'Geometry' },
      ],
      defaultValues: { distance: '5' },
    },
  ],

  Transform: [
    {
      type: 'Rotation',
      title: 'Rotation',
      ports: [
        { role: 'input',  name: 'object', type: 'Geometry' },
        { role: 'input',  name: 'angle',  type: 'Number' },
        { role: 'input',  name: 'axis',   type: 'Point' },
        { role: 'output', name: 'output', type: 'Geometry' },
      ],
      defaultValues: { angle: '45' },
    },
    {
      type: 'Translation',
      title: 'Translation',
      ports: [
        { role: 'input',  name: 'object',           type: 'Geometry' },
        { role: 'input',  name: 'vector',           type: 'Point' },
        { role: 'output', name: 'translated_object',type: 'Geometry' },
      ],
    },
  ],

  Math: [
    {
      type: 'Add',
      title: 'Add',
      ports: [
        { role: 'input',  name: 'a',      type: 'Number' },
        { role: 'input',  name: 'b',      type: 'Number' },
        { role: 'output', name: 'result', type: 'Number' },
      ],
      defaultValues: { a: '0', b: '0' },
    },
    {
      type: 'Multiply',
      title: 'Multiply',
      ports: [
        { role: 'input',  name: 'a',      type: 'Number' },
        { role: 'input',  name: 'b',      type: 'Number' },
        { role: 'output', name: 'result', type: 'Number' },
      ],
      defaultValues: { a: '1', b: '1' },
    },
    {
      type: 'Subtract',
      title: 'Subtract',
      ports: [
        { role: 'input',  name: 'a',      type: 'Number' },
        { role: 'input',  name: 'b',      type: 'Number' },
        { role: 'output', name: 'result', type: 'Number' },
      ],
      defaultValues: { a: '0', b: '0' },
    },
  ],

  Other: [
    {
      type: 'ScriptPy',
      title: 'Script.Py',
      ports: [
        { role: 'input',  name: 'script_code', type: 'Code' },
        { role: 'output', name: 'result',      type: 'Dynamic' },
      ],
    },
    {
      type: 'Outlier',
      title: 'Outlier',
      ports: [
        { role: 'input',  name: 'geometry', type: 'Geometry' },
        { role: 'output', name: 'filtered', type: 'Geometry' },
      ],
    },
  ],

  Building: [
    {
      type: 'BuildingFloor',
      title: 'Building Floor',
      ports: [
        { role: 'input',  name: 'footprint', type: 'Geometry' },
        { role: 'input',  name: 'height',    type: 'Number' },
        { role: 'output', name: 'floor',     type: 'Geometry' },
      ],
    },
  ],
}

let _nextId = 100
export function createNodeInstance(typeDef, position) {
  const nodeId = `node_${++_nextId}`
  const ports  = typeDef.ports.map((p, i) => ({
    id:        `${nodeId}_p${i}`,
    name:      p.name,
    type:      p.type,
    direction: p.role === 'input' ? 'input' : 'output',
    value:     typeDef.defaultValues?.[p.name] ?? '',
    control:   typeDef.slider && p.name === 'value' ? 'slider' : undefined,
    min:       typeDef.slider?.min,
    max:       typeDef.slider?.max,
    step:      typeDef.slider?.step,
  }))
  return {
    id:       nodeId,
    type:     typeDef.type,
    title:    typeDef.title,
    state:    'active',
    position: position || { x: 80, y: 80 },
    ports,
  }
}
