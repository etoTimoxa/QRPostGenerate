import { PAGE_SIZES } from '../constants';

const PT_TO_MM = 0.352778;
const MARGIN_MM = 20;

export function getAspectRatio(size, orientation) {
  const page = PAGE_SIZES[size] || PAGE_SIZES.a4;
  const w = orientation === 'landscape' ? page.height : page.width;
  const h = orientation === 'landscape' ? page.width : page.height;
  return w / h;
}

export function getPageLabel(size, orientation) {
  const page = PAGE_SIZES[size] || PAGE_SIZES.a4;
  const orient = orientation === 'landscape' ? 'альбомная' : 'книжная';
  return `${page.label} (${orient})`;
}

export function mmToPercent(mm, pageSizeMm) {
  return (mm / pageSizeMm) * 100;
}

export { MARGIN_MM, PT_TO_MM };
