import type { ImageMetadata } from 'astro';
const files = import.meta.glob<{ default: ImageMetadata }>('../assets/renders/*.jpg', { eager: true });

const list: [slug: string, title: string, alt: string][] = [
  ['cafe', 'Alone café', 'A small café at night, its warm windows the only light, reflected in the wet street.'],
  ['pond-side', 'Pond side', 'Late sunlight cuts through tall trees onto a figure sitting alone in the grass.'],
  ['sunset', 'Looking at the sunset', 'A figure in a hooded jacket stands in tall grass, facing a low sun under a dark sky.'],
  ['shop', 'Shop', 'A figure pushes a trolley through a dark store, backlit by a bright doorway.'],
  ['fridge', 'Fridge', 'A dark kitchen lit only by an open fridge at the end of the room.'],
  ['kitchen', 'Kitchen', 'A man stands in a dark kitchen, lit by the warm light under the wall cabinets.'],
  ['woods', 'Alone in the woods', 'A blue, fog-filled forest with ferns in front and a tiny figure between the trunks.'],
  ['restroom', 'Restroom', 'A figure bends over a sink in a long, dark public restroom under fluorescent tubes.'],
  ['window-rain', 'Window, rain', 'A dim living room. A floor lamp glows beside a sofa while a curtain blows in from the window.'],
  ['doorway', 'Doorway', 'A room glowing deep orange: a shelf with books, a plant and a clock, and a figure in a mirror.'],
  ['city-street', 'City street', 'Low angle of a figure under a tree outside an old shop with a Korean sign.'],
  ['river', 'River', 'A man sits on a grassy bank, looking across pale water toward a misty mountain.'],
  ['hang-around', 'Hang around', 'A wide, sunlit street lined with trees in front of a pale stone building.'],
  ['lonely', 'Lonely', 'A man sits hunched in a dark room, a single stripe of light across the polished floor.'],
  ['walk-around', 'Walk around', 'Seen from a fire escape, a person walks along a sunlit pavement beside red brick.'],
  ['porch', 'Porch', 'A figure leans against a post on a dark wooden porch, looking out at a misty forest.'],
  ['lakeside', 'Lakeside', 'A deep blue, foggy hillside with a faint figure almost lost in the mist.'],
  ['bedroom', 'Bedroom', 'A man sits on the edge of a bed in a dark room, a curtain hanging at the right.'],
  ['window-seat', 'Window seat', 'A figure sits in near darkness beside a tall window with white curtains.'],
];

export const renders = list.map(([slug, title, alt]) => ({ slug, title, alt, image: files[`../assets/renders/${slug}.jpg`].default }));
