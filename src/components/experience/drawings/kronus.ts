import { again, walk } from './moves';
import { GLIDE, SETTLE, SPRING, type Telling, arrive, pop } from './stage';

const SHOP = 250;
const PAGE = 1300;
const SHEET = 2250;
const PARTS = 3350;
const CUSTOMER = 3250;
const REQUEST = 4900;
const LANDS = REQUEST + 750;
const CHECKS = [LANDS + 150, LANDS + 1050];
const CHECKING = 600;
const OPENS = CHECKS[1] + CHECKING + 450;
// Open from about 8200 to closing time.
const CLOSES = 11000;
/** By now everything is back in the ground, and the page can be taken apart again unseen. */
const GONE = 12850;
const BELOW = '0 330px';
// The scene is no wider than it needs, so on wide boxes the edge is further off.
const OUTSIDE = 'calc((var(--span) - var(--half)) * 1px - 86px) 0';
const RISE = 'cubic-bezier(.22,1.15,.4,1)';
const SINK = 'cubic-bezier(.55,-.12,.85,.5)';

/** A shop and its web page come up; a customer's request passes both checks, the shop opens, and closes for the day. */
export const kronus: Telling = {
  length: 13200,
  tell(stage) {
    const { all, one, add, gap } = stage;
    add(one('[data-shop]'), [
      [SHOP, { translate: BELOW, easing: RISE }],
      [SHOP + 750, { translate: '0 0' }],
      [CLOSES + 1150, { translate: '0 0', easing: SINK }],
      [CLOSES + 1800, { translate: BELOW }],
    ]);
    add(one('[data-awning]'), [
      [SHOP + 600, { scale: '1 0', easing: SPRING }],
      [SHOP + 1050, { scale: '1 1' }],
      [CLOSES + 750, { scale: '1 1', easing: GLIDE }],
      [CLOSES + 1100, { scale: '1 0' }],
    ]);
    add(one('[data-board]'), [
      [SHOP + 750, { translate: '0 76px', easing: SPRING }],
      [SHOP + 1250, { translate: '0 0' }],
      [CLOSES + 850, { translate: '0 0', easing: GLIDE }],
      [CLOSES + 1200, { translate: '0 76px' }],
    ]);

    // The page goes back down in one piece.
    add(one('[data-page]'), [
      [PAGE, { translate: BELOW, easing: RISE }],
      [PAGE + 750, { translate: '0 0' }],
      [CLOSES + 800, { translate: '0 0', easing: SINK }],
      [CLOSES + 1450, { translate: BELOW }],
    ]);
    add(
      one('[data-sheet]'),
      again(
        [
          [SHEET, { translate: BELOW, easing: SETTLE }],
          [SHEET + 750, { translate: '0 0' }],
        ],
        GONE,
      ),
    );
    ['logo', 'menu', 'picture', 'title', 'slot'].forEach((name, i) => {
      const from = ['-30px 0', '30px 0', '0 -34px', '40px 0', '0 0'][i];
      add(one(`[data-part=${name}]`), again(arrive(PARTS + i * 110, from, 600, SPRING), GONE));
    });
    all('[data-check]').forEach((check, i) => {
      add(check, again(arrive(PARTS + 450 + i * 160, '0 34px', 600, SPRING), GONE));
      const at = CHECKS[i];
      add(one('[data-scan]', check), [
        [at, { opacity: 1, clipPath: 'inset(0 100% 0 0)', easing: GLIDE }],
        [at + CHECKING, { opacity: 1, clipPath: 'inset(0 0% 0 0)', easing: 'ease-out' }],
        [at + CHECKING + 500, { opacity: 0, clipPath: 'inset(0 0% 0 0)' }],
      ]);
      add(one('[data-tick]', check), again(pop(at + CHECKING - 60), GONE));
      add(
        one('[data-mark]', check),
        again(
          [
            [at + CHECKING + 60, { strokeDashoffset: '1', easing: SETTLE }],
            [at + CHECKING + 400, { strokeDashoffset: '0' }],
          ],
          GONE,
        ),
      );
    });

    // The request leaves the customer's phone. SVG lengths are in the drawing's units, not in CSS pixels.
    const request = one('[data-request]');
    const zoom = (request as SVGGElement).getScreenCTM()!.a;
    const { x, y } = gap(one('[data-phone]'), request);
    const from = `${x / zoom}px ${y / zoom}px`;
    const above = `${(x / zoom) * 0.5}px ${Math.min(y / zoom, 0) - 34}px`;
    add(
      request,
      again(
        [
          [REQUEST, { opacity: 0, translate: from, scale: '.2', easing: 'ease-out' }],
          [REQUEST + 120, { opacity: 1 }],
          [REQUEST + 340, { translate: above, scale: '.8', easing: 'cubic-bezier(.4,0,.7,1)' }],
          [LANDS, { translate: '0px 0px', scale: '1.12', easing: SETTLE }],
          [LANDS + 300, { scale: '1' }],
        ],
        GONE,
      ),
    );
    const customer = one('[data-person=customer]');
    walk(stage, customer, OUTSIDE, [
      { at: CUSTOMER, time: 1150, to: '0px 0', face: 1 },
      { at: CLOSES + 500, time: 1050, to: OUTSIDE, face: -1 },
    ]);
    add(one('[data-arm]', customer), [
      [REQUEST - 600, { rotate: '0deg', easing: GLIDE }],
      [REQUEST - 150, { rotate: '-52deg' }],
      [CLOSES + 50, { rotate: '-52deg', easing: GLIDE }],
      [CLOSES + 420, { rotate: '0deg' }],
    ]);
    add(one('[data-fore]', customer), [
      [REQUEST - 600, { rotate: '-10deg', easing: GLIDE }],
      [REQUEST - 100, { rotate: '-62deg' }],
      [CLOSES, { rotate: '-62deg', easing: GLIDE }],
      [CLOSES + 400, { rotate: '-10deg' }],
    ]);
    // Down at the phone, up at the page, and a nod once it is approved.
    const approved = CHECKS[1] + CHECKING;
    add(one('[data-head]', customer), [
      [REQUEST - 450, { rotate: '0deg', easing: GLIDE }],
      [REQUEST - 100, { rotate: '12deg', easing: GLIDE }],
      [LANDS, { rotate: '12deg', easing: GLIDE }],
      [LANDS + 350, { rotate: '-8deg', easing: 'ease-in-out' }],
      [approved, { rotate: '-8deg', easing: 'ease-in-out' }],
      [approved + 200, { rotate: '10deg', easing: 'ease-in-out' }],
      [approved + 420, { rotate: '-6deg', easing: 'ease-in-out' }],
      [approved + 650, { rotate: '0deg' }],
    ]);

    // The light comes on, the door opens, the sign flickers once and stays. At closing time, the other way round.
    add(one('[data-light]'), [
      [OPENS - 250, { opacity: 0, easing: 'ease-out' }],
      [OPENS + 50, { opacity: 1 }],
      [CLOSES + 400, { opacity: 1, easing: 'ease-in' }],
      [CLOSES + 600, { opacity: 0 }],
    ]);
    add(one('[data-door]'), [
      [OPENS - 150, { scale: '1 1', easing: GLIDE }],
      [OPENS + 450, { scale: '.16 1' }],
      [CLOSES + 50, { scale: '.16 1', easing: GLIDE }],
      [CLOSES + 550, { scale: '1 1' }],
    ]);
    add(one('[data-sign]'), [
      [OPENS, { opacity: 0.16 }],
      [OPENS + 60, { opacity: 1 }],
      [OPENS + 130, { opacity: 0.3 }],
      [OPENS + 260, { opacity: 1 }],
      [CLOSES + 300, { opacity: 1 }],
      [CLOSES + 360, { opacity: 0.3 }],
      [CLOSES + 430, { opacity: 0.8 }],
      [CLOSES + 520, { opacity: 0.16 }],
    ]);
    const owner = one('[data-person=owner]');
    add(one('[data-owner]'), [
      [OPENS - 250, { opacity: 0 }],
      [OPENS - 100, { opacity: 1 }],
      [CLOSES + 550, { opacity: 1 }],
      [CLOSES + 600, { opacity: 0 }],
    ]);
    add(one('[data-arm]', owner), [
      [OPENS + 250, { rotate: '0deg', easing: SPRING }],
      [OPENS + 750, { rotate: '-95deg' }],
      [CLOSES - 150, { rotate: '-95deg', easing: GLIDE }],
      [CLOSES + 250, { rotate: '0deg' }],
    ]);
    add(one('[data-fore]', owner), [
      [OPENS + 300, { rotate: '0deg', easing: GLIDE }],
      [OPENS + 700, { rotate: '-66deg', easing: 'ease-in-out' }],
      [OPENS + 900, { rotate: '-22deg', easing: 'ease-in-out' }],
      [OPENS + 1100, { rotate: '-66deg', easing: 'ease-in-out' }],
      [OPENS + 1300, { rotate: '-22deg', easing: 'ease-in-out' }],
      [OPENS + 1550, { rotate: '-48deg' }],
      [CLOSES - 150, { rotate: '-48deg', easing: GLIDE }],
      [CLOSES + 250, { rotate: '0deg' }],
    ]);
  },
};
