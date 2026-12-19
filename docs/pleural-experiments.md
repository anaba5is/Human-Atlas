# Pleural fit: constrained scratch experiments

Run `node scripts/experiment-pleural-fit.mjs` from the repository root. It reads the assembled male reference, the shared `lung-fit-tools.mjs`, and the existing pleural and basal-airway checks. It creates candidate geometry only in a temporary directory, deletes that directory on exit, and never writes to the model assets. Each local comparison reads back the same serialized fixture passed to both measurement subprocesses. Mesh checks reject non-finite coordinates, invalid indices, empty arrays and degenerate faces. The script needs the installed project dependencies and writes one JSON result per candidate. No candidate below is accepted for use.

## Method and controls

The control applies zero displacement. Five anterior trials shift the left lung and visceral pleura in negative z, with Gaussian widths of 25 or 12 mm centered at (90.76, 1366.49, 22.27) mm and peak displacements of 1–3 mm. Two posterior trials use a 20 mm width and a peak displacement of 1 or 2 mm toward the nearest parietal surface from (52.34, 1219.40, −14.52) mm. The same continuous field moves each left lung component and the left visceral pleura; right meshes and the parietal shell are not moved. Face connectivity and indices are retained.

For anterior comparisons, the script fixes the **same 516 vertex indices** selected from the original upper lung with y > 1300 and z > 0 mm. The earlier report reselected after displacement and therefore changed the denominator. The posterior measurement follows the same 108 original lung and visceral vertices within 25 mm of the posterior center. Distances are to the largest closed left parietal shell, with exterior positive; see [pleural fit](pleural-fit.md) for its sign and scale controls. Counts are vertex-sampled, not area-weighted.

It recomputes the audit's 2 mm lung voxel fill and highest-winding segment assignment for all **8,767** sampled bronchial-tree vertices. It also runs the existing focused basal validator for each fixture. It compares triangle normals, nonadjacent left-lung triangle crossing pairs, and crossings between moved lung/visceral triangles and the left ribs, diaphragm and estimated left phrenic mesh. An independent crossing and separation control exercises the segment–triangle test. It samples unsigned moved-vertex clearance to those same obstacles and reports how many are within 1 mm. The crossing and clearance screens compare the same triangles or vertices before and after each trial, limited to triangles with a vertex moved at least 0.01 mm. They do not cover all anatomy, coplanar contacts, triangle interiors for the clearance sample, or full continuous displacement paths.

A trial is rejected if a sampled airway loses containment or named-segment agreement, an inspected face reverses, a new crossing **triangle pair** appears, an inspected vertex newly moves within 1 mm of an obstacle, or the focused airway validator fails. A changed pair can reflect a crossing moving between adjacent triangles rather than a new isolated intersection; it is nevertheless treated conservatively. Passing these screens would not establish safety or anatomy. No candidate is promoted to an asset.

## Results

| Trial | Fixed anterior max (mm) | Fixed posterior max (mm) | Airway findings relative to control | Added obstacle crossing pairs | Result |
| --- | ---: | ---: | --- | ---: | --- |
| Zero displacement | 8.121 | 28.155 | None | 0 | Control |
| Anterior 25 mm / 1 mm | 7.547 | 28.155 | Left anterior tree: 4 fewer in lung, 3 fewer in named segment | 33 | Reject |
| Anterior 25 mm / 2 mm | 6.972 | 28.155 | Left anterior: 4 fewer in lung and named segment; left posterior: 3 fewer named; medial basal: 1 fewer named | 36 | Reject |
| Anterior 25 mm / 3 mm | 6.437 | 28.155 | Left anterior: 6 fewer in lung, 10 fewer named; left posterior: 3 fewer named; medial basal: 1 fewer named | 45 | Reject |
| Anterior 12 mm / 1 mm | 7.605 | 28.155 | Left anterior: 4 fewer in lung | 21 | Reject |
| Anterior 12 mm / 2 mm | 7.122 | 28.155 | Left anterior: 4 fewer in lung, 3 fewer named | 21 | Reject |
| Posterior 20 mm / 1 mm | 8.121 | 27.205 | No sampled tree count changed | 50 | Reject |
| Posterior 20 mm / 2 mm | 8.121 | 26.255 | No sampled tree count changed | 84 | Reject |

The anterior crossing-pair additions include the left third/fourth ribs; posterior additions include the diaphragm. All trials retained face indices, had zero sampled face-normal flips and introduced zero detected nonadjacent left-lung crossing pairs under this screen. Several baseline crossings already exist; the obstacle pair counts compare within each trial's moved region, whose size varies with displacement. For example, anterior 25/2 mm had 729 pre-existing and 698 resulting pairs, with 36 added and 67 removed. A lower total does not establish that the new pairs are acceptable. In the same trial 45 versus 46 moved vertices were within 1 mm of an inspected obstacle; unsigned proximity is not a signed clearance.

The zero control reproduces 92/516 exterior anterior vertices, a maximum of 8.121 mm, and unchanged airway counts. No right-sided airway assignment or containment counts changed in these left-sided trials. This is a sampled check, not proof of bilateral anatomical validity.

## Why the prior basal hit changed

The left medial basal sample `FJ2442:116` at approximately (103.890, 1251.931, −4.271) mm remains inside the voxelized lung in the 25/2 and 25/3 mm anterior trials. In the control its medial and anterior basal winding scores are 0.320630752 and 0.320508722. At 25/2 they are 0.320587098 and 0.320588221: the highest-score winner changes by a very small margin. The lung bounding-box lower corner, and therefore the 2 mm voxel grid origin, is unchanged to 0.000001 mm in these anterior trials. The lost named hit is caused by the changed winding ranking, not by this sample leaving the voxelized lung. This does not rule out voxelization effects at other samples.

## Source discrepancy and next steps

The [review packet](thorax-review-packet.md) now reports the restricted anterior projection and the current bilateral measurements. A prior version said zero visceral pleural vertices lay outside the parietal shell. That claim does not match either current assembly: without the phrenic overlay, 1,398/3,002 left and 1,829/3,002 right visceral vertices are exterior; with it, 1,491/3,002 left and 1,902/3,002 right are exterior. These comparisons use the current measurement's selected closed shell and vertex metric; the historical measurement method and exact earlier assets are not established, so the cause of the discrepancy remains open.

The posterior maximum lies near the lower parietal boundary and diaphragm, where the two posterior tests shift existing crossing pairs despite preserving sampled airway scores. Before further correction, independently inspect the original donor shells and historical review geometry, localize existing rib and diaphragm intersections, and develop correspondence-preserving constraints for both lungs, visceral pleura, fixed airways and nerves. Validate any proposal with continuous collision/clearance checks, mesh topology and an anatomical review; do not infer specimen-specific anatomy from this multi-donor composite.
