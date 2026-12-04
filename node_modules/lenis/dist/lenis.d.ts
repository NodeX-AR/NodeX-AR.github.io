/**
 * Dimensions class to handle the size of the content and wrapper
 *
 * @example
 * const dimensions = new Dimensions(wrapper, content)
 * dimensions.on('resize', (e) => {
 *   console.log(e.width, e.height)
 * })
 */
declare class Dimensions {
  private wrapper;
  private content;
  width: number;
  height: number;
  scrollHeight: number;
  scrollWidth: number;
  private debouncedResize?;
  private wrapperResizeObserver?;
  private contentResizeObserver?;
  constructor(wrapper: HTMLElement | Window | Element, content: HTMLElement | Element, { autoResize, debounce: debounceValue }?: {
    autoResize?: boolean | undefined;
    debounce?: number | undefined;
  });
  destroy(): void;
  resize: () => void;
  onWrapperResize: () => void;
  onContentResize: () => void;
  get limit(): {
    x: number;
    y: number;
  };
}
export type OnUpdateCallback = (value: number, completed: boolean) => void;
export type OnStartCallback = () => void;
export type FromToOptions = {
  /**
   * Linear interpolation (lerp) intensity (between 0 and 1)
   * @default 0.1
   */
  lerp?: number;
  /**
   * The duration of the scroll animation (in s)
   * @default 1
   */
  duration?: number;
  /**
   * The easing function to use for the scroll animation
   * @default (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t))
   */
  easing?: EasingFunction;
  /**
   * Called when the scroll starts
   */
  onStart?: OnStartCallback;
  /**
   * Called when the scroll progress changes
   */
  onUpdate?: OnUpdateCallback;
};
export type UserData = Record<string, unknown>;
export type Scrolling = boolean | 'native' | 'smooth';
export type LenisEvent = 'scroll' | 'virtual-scroll';
export type ScrollCallback = (lenis: Lenis) => void;
export type VirtualScrollCallback = (data: VirtualScrollData) => void;
export type VirtualScrollData = {
  deltaX: number;
  deltaY: number;
  event: WheelEvent | TouchEvent;
};
export type Orientation = 'vertical' | 'horizontal';
export type GestureOrientation = 'vertical' | 'horizontal' | 'both';
export type EasingFunction = (time: number) => number;
export type ScrollToOptions = {
  /**
   * The offset to apply to the target value
   * @default 0
   */
  offset?: number;
  /**
   * Skip the animation and jump to the target value immediately
   * @default false
   */
  immediate?: boolean;
  /**
   * Lock the scroll to the target value: the user can't scroll until it is
   * reached
   *
   * It can't stop a native touch scroll that is already under way (touch
   * without `syncTouch`): the finger then wins, the scroll is cancelled and
   * `onComplete` is not called. Use `syncTouch` for a lock that always holds
   * @default false
   */
  lock?: boolean;
  /**
   * The duration of the scroll animation (in s)
   */
  duration?: number;
  /**
   * The easing function to use for the scroll animation
   * @default (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t))
   */
  easing?: EasingFunction;
  /**
   * Linear interpolation (lerp) intensity (between 0 and 1)
   * @default 0.1
   */
  lerp?: number;
  /**
   * Called when the scroll starts
   */
  onStart?: (lenis: Lenis) => void;
  /**
   * Called when the scroll completes
   */
  onComplete?: (lenis: Lenis) => void;
  /**
   * Scroll even if stopped
   * @default false
   */
  force?: boolean;
  /**
   * Scroll initiated from outside of the lenis instance
   * @default false
   */
  programmatic?: boolean;
  /**
   * User data that will be forwarded through the scroll event
   */
  userData?: UserData;
};
export type LenisOptions = {
  /**
   * The element that will be used as the scroll container
   * @default window
   */
  wrapper?: Window | HTMLElement | Element;
  /**
   * The element that contains the content that will be scrolled, usually `wrapper`'s direct child
   * @default document.documentElement
   */
  content?: HTMLElement | Element;
  /**
   * The element that will listen to `wheel` and `touch` events
   * @default window
   */
  eventsTarget?: Window | HTMLElement | Element;
  /**
   * Smooth the scroll initiated by `wheel` events
   * @default true
   */
  smoothWheel?: boolean;
  /**
   * Mimic touch device scroll while allowing scroll sync
   * @default false
   */
  syncTouch?: boolean;
  /**
   * Linear interpolation (lerp) intensity (between 0 and 1)
   * @default 0.075
   */
  syncTouchLerp?: number;
  /**
   * Manage the the strength of `syncTouch` inertia
   * @default 1.7
   */
  touchInertiaExponent?: number;
  /**
   * Scroll duration in seconds
   */
  duration?: number;
  /**
   * Scroll easing function
   * @default (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t))
   */
  easing?: EasingFunction;
  /**
   * Linear interpolation (lerp) intensity (between 0 and 1)
   * @default 0.1
   */
  lerp?: number;
  /**
   * Enable infinite scrolling
   * @default false
   */
  infinite?: boolean;
  /**
   * The orientation of the scrolling. Can be `vertical` or `horizontal`
   * @default vertical
   */
  orientation?: Orientation;
  /**
   * The orientation of the gestures. Can be `vertical`, `horizontal` or `both`
   * @default vertical
   */
  gestureOrientation?: GestureOrientation;
  /**
   * The multiplier to use for touch events
   * @default 1
   */
  touchMultiplier?: number;
  /**
   * The multiplier to use for mouse wheel events
   * @default 1
   */
  wheelMultiplier?: number;
  /**
   * Resize instance automatically
   * @default true
   */
  autoResize?: boolean;
  /**
   * Manually prevent scroll to be smoothed based on elements traversed by events
   */
  prevent?: (node: HTMLElement) => boolean;
  /**
   * Manually modify the events before they get consumed
   */
  virtualScroll?: (data: VirtualScrollData) => boolean;
  /**
   * Wether or not to enable overscroll on a nested Lenis instance, similar to CSS overscroll-behavior (https://developer.mozilla.org/en-US/docs/Web/CSS/overscroll-behavior)
   * @default true
   */
  overscroll?: boolean;
  /**
   * If `true`, Lenis will automatically run `requestAnimationFrame` loop
   * @default false
   */
  autoRaf?: boolean;
  /**
   * If `true`, Lenis will handle anchor links automatically
   * @default false
   */
  anchors?: boolean | ScrollToOptions;
  /**
   * If `true`, Lenis will automatically start/stop based on wrapper's overflow property
   * @default false
   */
  autoToggle?: boolean;
  /**
   * How nested scrollable elements are handled.
   * - `false`: nested scrollable elements are not detected
   * - `true`: nested scrollable elements scroll natively
   * - `'smooth'`: the first wheel (or touch, with `syncTouch`) on a nested
   *   scrollable element mounts its own Lenis instance on it, with this
   *   instance's config, so it scrolls smoothly too. Retrieve it with `Lenis.get(element)`
   * @default false
   */
  allowNestedScroll?: boolean | 'smooth';
  /**
   * @deprecated use `naiveDimensions` instead
   */
  __experimental__naiveDimensions?: boolean;
  /**
   * If `true`, Lenis will use naive dimensions calculation, be careful this has a performance impact
   * @default false
   */
  naiveDimensions?: boolean;
  /**
   * If `true`, Lenis will stop inertia when an internal link is clicked
   * @default false
   */
  stopInertiaOnNavigate?: boolean;
  /**
   * If `true`, Lenis will honor the user's `prefers-reduced-motion` setting: smoothing is disabled (`lerp` forced to `1` so scroll tracks the input device 1:1) and programmatic scrolls become instant, while scroll keeps running on the main thread
   * @default true
   */
  respectReducedMotion?: boolean;
};
declare global {
  interface Window {
    lenisVersion: string;
    lenis: {
      version?: string;
      horizontal?: boolean;
      snap?: boolean;
      touch?: boolean;
    };
  }
}
type OptionalPick<T, F extends keyof T> = Omit<T, F> & Partial<Pick<T, F>>;
declare class Lenis {
  private _isScrolling;
  private _isStopped;
  private _isLocked;
  private _isManuallyLocked;
  private _preventNextNativeScrollEvent;
  private _resetVelocityTimeout;
  private _rafId;
  private _isDraggingSelection;
  private readonly nestedInstances;
  private _nestedSweepFrame;
  private _adopter;
  private readonly reducedMotionMediaQuery;
  /**
   * Whether or not the user is touching the screen
   */
  isTouching?: boolean;
  /**
   * Whether or not the device is running iOS
   */
  isIos: boolean;
  /**
   * The time in ms since the lenis instance was created
   */
  time: number;
  /**
   * User data that will be forwarded through the scroll event
   *
   * @example
   * lenis.scrollTo(100, {
   *   userData: {
   *     foo: 'bar'
   *   }
   * })
   */
  userData: UserData;
  /**
   * The last velocity of the scroll
   */
  lastVelocity: number;
  /**
   * The current velocity of the scroll
   */
  velocity: number;
  /**
   * The direction of the scroll
   */
  direction: 1 | -1 | 0;
  /**
   * The options passed to the lenis instance
   */
  options: OptionalPick<Required<LenisOptions>, 'duration' | 'easing' | 'prevent' | 'virtualScroll' | '__experimental__naiveDimensions'>;
  /**
   * The target scroll value
   */
  targetScroll: number;
  /**
   * The animated scroll value
   */
  animatedScroll: number;
  private readonly animate;
  private readonly emitter;
  readonly dimensions: Dimensions;
  private readonly virtualScroll;
  /**
   * The Lenis instance mounted on `element`, created manually or adopted via
   * `allowNestedScroll: 'smooth'`, if any
   *
   * @param element The wrapper element (use `document.documentElement` for the window instance)
   */
  static get(element: Element): Lenis | undefined;
  constructor({ wrapper, content, eventsTarget, smoothWheel, syncTouch, syncTouchLerp, touchInertiaExponent, duration, // in seconds
    easing, lerp, infinite, orientation, // vertical, horizontal
    gestureOrientation, // vertical, horizontal, both
    touchMultiplier, wheelMultiplier, autoResize, prevent, virtualScroll, overscroll, autoRaf, anchors, autoToggle, // https://caniuse.com/?search=transition-behavior
    allowNestedScroll, __experimental__naiveDimensions, naiveDimensions, stopInertiaOnNavigate, respectReducedMotion }?: LenisOptions);
  /**
   * Destroy the lenis instance, remove all event listeners and clean up the class name
   */
  destroy(): void;
  /**
   * Add an event listener for the given event and callback
   *
   * @param event Event name
   * @param callback Callback function
   * @returns Unsubscribe function
   */
  on(event: 'scroll', callback: ScrollCallback): () => void;
  on(event: 'virtual-scroll', callback: VirtualScrollCallback): () => void;
  /**
   * Remove an event listener for the given event and callback
   *
   * @param event Event name
   * @param callback Callback function
   */
  off(event: 'scroll', callback: ScrollCallback): void;
  off(event: 'virtual-scroll', callback: VirtualScrollCallback): void;
  private onScrollEnd;
  private dispatchScrollendEvent;
  get overflow(): string;
  private checkOverflow;
  private onTransitionEnd;
  private setScroll;
  private onClick;
  private onPointerDown;
  private isTouchOnSelectionHandle;
  private onVirtualScroll;
  /**
   * Force lenis to recalculate the dimensions
   */
  resize(): void;
  private emit;
  private onNativeScroll;
  /**
   * End a native scroll 400ms after the last native scroll event or
   * non-smoothed gesture
   */
  private settleNativeScrollLater;
  private internalReset;
  /**
   * Stop the current scroll animation where it is and sync Lenis to the page
   *
   * Call it before something else scrolls the page, like a client-side router
   * on navigation, so Lenis doesn't carry on toward its previous target.
   */
  reset(): void;
  /**
   * Start lenis scroll after it has been stopped
   */
  start(): void;
  private internalStart;
  /**
   * Stop lenis scroll
   */
  stop(): void;
  private internalStop;
  /**
   * Block wheel and touch gestures until `unlock()`, like
   * `scrollTo(target, { lock: true })` does for the length of its scroll
   *
   * Unlike `stop()`, the page stays scrollable: `scrollTo` and native scrolling
   * (keyboard, scrollbar, a native touch pan already under way) still run.
   */
  lock(): void;
  /**
   * Release the lock
   */
  unlock(): void;
  /**
   * RequestAnimationFrame for lenis
   *
   * @param time The time in ms from an external clock like `requestAnimationFrame` or Tempus
   */
  raf: (time: number) => void;
  /** Whether this instance or one it adopted has an animation running */
  private get isAnimating();
  /** Start the `autoRaf` loop if it is idle */
  private startRaf;
  /**
   * Scroll to a target value
   *
   * @param target The target value to scroll to
   * @param options The options for the scroll
   *
   * @example
   * lenis.scrollTo(100, {
   *   offset: 100,
   *   duration: 1,
   *   easing: (t) => 1 - Math.cos((t * Math.PI) / 2),
   *   lerp: 0.1,
   *   onStart: () => {
   *     console.log('onStart')
   *   },
   *   onComplete: () => {
   *     console.log('onComplete')
   *   },
   * })
   */
  scrollTo(_target: number | string | Element, { offset, immediate, lock, programmatic, // called from outside of the class
    lerp, duration, easing, onStart, onComplete, force, // scroll even if stopped
    userData }?: ScrollToOptions): void;
  private preventNextNativeScrollEvent;
  /**
   * Destroy adopted instances whose element left the DOM. `destroy` cascades,
   * so the adopted instances of an unmounted subtree go with it.
   */
  private sweepNestedInstances;
  /** Whether a nested scroller can be adopted by `allowNestedScroll: 'smooth'` */
  private isNestedAdoptable;
  /**
   * `allowNestedScroll: 'smooth'`: mount a Lenis instance on the nested scroller
   * the user just scrolled, with this instance's config (including
   * `allowNestedScroll`, so it recurses), and hand it the in-flight gesture.
   * The child is advanced by this instance's raf and destroyed with it.
   */
  private adoptNestedScroller;
  private hasNestedScroll;
  /**
   * The root element on which lenis is instanced
   */
  get rootElement(): HTMLElement;
  /**
   * The limit which is the maximum scroll value
   */
  get limit(): number;
  /**
   * Whether or not the scroll is horizontal
   */
  get isHorizontal(): boolean;
  /**
   * The actual scroll value
   */
  get actualScroll(): number;
  /**
   * The current scroll value
   */
  get scroll(): number;
  /**
   * The progress of the scroll relative to the limit
   */
  get progress(): number;
  /**
   * Current scroll state
   */
  get isScrolling(): Scrolling;
  private set isScrolling(value);
  /**
   * Check if lenis is stopped
   */
  get isStopped(): boolean;
  private set isStopped(value);
  /**
   * Check if lenis is locked
   */
  get isLocked(): boolean;
  private set isLocked(value);
  /**
   * Check if lenis is smooth scrolling
   */
  get isSmooth(): boolean;
  /**
   * Whether the user prefers reduced motion and lenis is honoring it (see `respectReducedMotion` option)
   */
  get prefersReducedMotion(): boolean;
  /**
   * The class name applied to the wrapper element
   */
  get className(): string;
  private updateClassName;
  private cleanUpClassName;
}
export { Lenis as default };
//# sourceMappingURL=lenis.d.ts.map