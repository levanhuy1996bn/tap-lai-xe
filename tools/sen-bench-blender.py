"""Run with blender -b --factory-startup --python-exit-code 1 -P tools/sen-bench-blender.py"""
from pathlib import Path

import bpy


def inspect_bench(path):
    """Check world-space dimensions after glTF Y-up to Blender Z-up conversion."""
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.context.scene.unit_settings.system = 'METRIC'
    assert 'FINISHED' in bpy.ops.import_scene.gltf(filepath=str(path))
    bpy.context.view_layer.update()
    bench = bpy.data.objects['SenBench']
    assert bench.matrix_world.translation.length < 1e-5
    parts = [obj for obj in bench.children if obj.type == 'MESH']
    assert {obj.name for obj in parts} == {'Teak', 'Frame'}
    positions = [obj.matrix_world @ vertex.co for obj in parts for vertex in obj.data.vertices]
    spans = [max(axis) - min(axis) for axis in zip(*positions)]
    for actual, expected in zip(spans, (1.8, .562, .865)):
        assert abs(actual - expected) < .002, (path, spans)
    assert abs(min(p.z for p in positions)) < .001
    # The backrest points towards -Z in Three.js, +Y in Blender.
    assert all(p.y > .15 for p in positions if p.z > .5)
    print(path.name, spans)


root = Path(__file__).resolve().parents[1]
output = root / "test-results" / "scenery-83"
output.mkdir(exist_ok=True, parents=True)
inspect_bench(root / "public/models/sen-bench.glb")
bpy.ops.wm.save_as_mainfile(filepath=str(output / "sen-bench.blend"))
exported = output / "sen-bench-blender.glb"
result = bpy.ops.export_scene.gltf(filepath=str(exported), export_format='GLB',
                                   export_yup=True, export_extras=True)
assert 'FINISHED' in result
assert 0 < exported.stat().st_size <= 128 * 1024
inspect_bench(exported)
