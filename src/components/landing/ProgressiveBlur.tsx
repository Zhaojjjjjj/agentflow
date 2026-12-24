/**
 * 导航下方的渐进模糊带（progressive-blur）：多层 backdrop-filter + mask，
 * 模糊在导航边缘最强、向下逐级减弱直至消失，内容滚过时柔和溶解而非硬切。
 * 纯 CSS 实现见 globals.css .progressive-blur。
 */
export default function ProgressiveBlur() {
  return (
    <div aria-hidden className="progressive-blur pointer-events-none fixed inset-x-0 top-16 z-20 h-14">
      <div />
      <div />
      <div />
    </div>
  );
}
