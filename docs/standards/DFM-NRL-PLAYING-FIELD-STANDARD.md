# DFM NRL Playing Field Construction Standard

**Organisation:** Digital Franchise Manager (DFM)  
**Department:** Visual Arts & Game UI Design  
**Project:** Digital Rugby League (DRL)  
**Status:** Permanent DFM design and construction standard  
**Application:** DFM franchise stadiums, DRL competition venues, training environments, match presentation and related visual assets  
**Implementation branch:** feat/dfm-visual-foundation

## 1. Authority and source hierarchy

This document records the DFM Project Owner's supplied master construction specification. It is the implementation baseline for the DFM field model. It is not, by itself, an NRL certification or a substitute for the current applicable competition ground-marking plan.

When producing a venue intended to represent an NRL competition ground, validate against the current applicable documents in this order:

1. Current NRL Laws of the Game.
2. Current NRL competition ground-marking specification and diagram.
3. Current NRL stadium and venue requirements applicable to the competition.
4. International Rugby League Laws of the Game.
5. Other applicable authoritative NRL technical publications.

Record each source title, publication/revision date, applicable competition and the features it governs. If documents conflict, record the conflict and governing source. Do not silently reconcile conflicting requirements. Do not claim current-year compliance until the current documents have been obtained and reviewed.

## 2. Master dimensions

| Component | DFM baseline |
|---|---:|
| Main playing field, goal line to goal line | 100 m |
| Playing width, touchline to touchline | 68 m |
| First in-goal depth | 8 m |
| Second in-goal depth | 8 m |
| Total playing surface length | 116 m |
| Total playing surface width | 68 m |
| Total playing surface area | 7,888 m² |

The 100 m main field is measured between the two goal lines. The complete playing surface includes both 8 m in-goal areas and is 116 m long. The goal line is the boundary between the main playing field and its in-goal area; it is not the dead-ball line.

## 3. Coordinate system

Use metres. X is field width, Y is total playing-surface length, and Z is vertical elevation.

- Left touchline: X = 0.
- Right touchline: X = 68.
- Field centre: X = 34.
- First dead-ball line: Y = 0.
- First goal line: Y = 8.
- First 10 m line: Y = 18.
- First 20 m line: Y = 28.
- First 30 m line: Y = 38.
- First 40 m line: Y = 48.
- Halfway line: Y = 58.
- Opposite 40 m line: Y = 68.
- Opposite 30 m line: Y = 78.
- Opposite 20 m line: Y = 88.
- Opposite 10 m line: Y = 98.
- Opposite goal line: Y = 108.
- Opposite dead-ball line: Y = 116.

All field objects and markings must derive from this coordinate reference. The main field occupies Y = 8 through Y = 108. The first and second in-goal areas occupy Y = 0 through Y = 8 and Y = 108 through Y = 116 respectively.

## 4. Boundaries and symmetry

The playing surface is rectangular and symmetrical. It has two touchlines, two goal lines, two dead-ball lines, two touch-in-goal boundaries and four corner positions. Both goal structures are centred on X = 34. The halfway line is at Y = 58 and divides the main field into equal 50 m halves.

## 5. Field markings

The DFM baseline requires the transverse distance lines at Y = 18, 28, 38, 48, 58, 68, 78, 88 and 98. Main white markings are white. Principal field lines are 0.15 m wide. The DFM prompt specifies red 20 m and 40 m markings where the applicable ground-marking plan requires them; the implementation marks the 20 m and 40 m transverse lines red as the documented correction to the initial implementation.

Media restraining lines are red, 0.10 m wide and offset 1.5 m outside each touchline. They are represented at X = -1.5 and X = 69.5. They are external control markings, not part of the 68 m playing width.

Distance numbers 10, 20, 30, 40 and 50 are required in both halves, consistently sized and aligned. The 50 m marker is centred and has no arrow. Other number and arrow orientation must follow the approved ground-marking diagram and the designated principal television-camera side.

Scrum markings are required at the applicable 10 m and 20 m distances from each touchline, in white and 0.10 m wide. Their precise shape, length, longitudinal placement and diagram-specific treatment are not inferred in this implementation: those details remain blocked pending the applicable official marking diagram.

Do not add decorative or undocumented markings.

## 6. Goal lines, in-goals and goal structures

Exactly two goal lines are positioned at Y = 8 and Y = 108. Each spans the full 68 m width and separates the main playing field from its in-goal. The dead-ball lines are at Y = 0 and Y = 116.

Exactly two goal structures are required, centred at X = 34 and positioned on their respective goal lines. Each has two uprights 5.5 m apart, 16 m high, and a crossbar 3 m above ground. The DFM baseline recommends padding the bottom 2 m of each upright.

For a centred structure, upright centres are X = 31.25 m and X = 36.75 m. Longitudinal positions are Y = 8 m and Y = 108 m. Goal structures must never be placed on the dead-ball lines.

Exactly four non-rigid corner posts are required, at least 1.25 m high. Position them at the intersections of the two goal lines and two touchlines: (0,8), (68,8), (0,108), (68,108). Do not put them at dead-ball corners.

## 7. Surface and presentation

Use consistent professionally maintained turf, clear white and red markings, realistic grass texture and even lighting. Grass detail must not obscure line visibility. Elevated, isometric and top-down presentations must preserve the field's actual dimensions and spatial relationships. Full-field presentations must show both in-goals, both goal structures, boundaries and all major markings. Top-down views should use orthographic or near-orthographic projection.

When integrating a stadium, keep the playing surface independent of surrounding architecture. Stands, scoreboards, lighting, tunnels and advertising structures must not overlap or distort the playing surface or obstruct goal structures.

## 8. Machine-readable implementation rules

The field model in src/features/stadium/field is the single source of truth for geometry and marking coordinates. Do not duplicate dimensions as unrelated UI literals. Geometry, marking data and validation must be imported from that model.

The validator must check:
- 100 m main field length and 68 m width.
- 8 m in-goals at both ends.
- 116 m total surface length and 7,888 m² area.
- All transverse marking coordinates and halfway position.
- Goal lines and dead-ball lines.
- Exactly two goal structures, centred at the correct coordinates.
- 5.5 m upright spacing, 16 m upright height and 3 m crossbar height.
- Exactly four corner posts at goal-line/touchline intersections.
- Media restraining line offsets.

The validator must not report full compliance while scrum-marking geometry, camera-side numbering orientation or current official document validation remains outstanding.

## 9. Validation status and unresolved items

The supplied DFM dimensions and coordinates are encoded as the design baseline. Automated validation can verify the internal geometry and relationships. A rendered SVG is a visual representation, not proof of surveyed construction accuracy or regulatory approval.

Outstanding source-validation items:
- Obtain and record the current NRL competition ground-marking diagram and revision.
- Confirm the exact 20 m and 40 m line colour treatment against that diagram.
- Confirm number placement, font/height, arrows and principal camera orientation.
- Confirm scrum-marking geometry and exact placements.
- Confirm media restraining line treatment for the applicable competition/venue.
- Confirm any venue-specific safety run-off requirements.
- Confirm the applicable current goal-post, padding and corner-post requirements.

Until these items are resolved, field readiness must remain **Not assessed** and the application must not label the field NRL-certified or fully compliant.

## 10. Reuse and change control

Use the same field model across DFM franchise stadiums, DRL Classic Cup, DRL Draft Premiership, competition venues, training environments and match presentation. Classic and Draft remain independent competition systems; the field geometry may be shared without merging competition logic.

Any venue-specific variation requires explicit Project Owner approval and must be documented separately from this standard. Changes to master dimensions or coordinates require an update to this document, the field model and its validation checks in the same change set.
