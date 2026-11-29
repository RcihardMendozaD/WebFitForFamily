import { useWindowDimensions } from 'react-native';
import { WIDE_BREAKPOINT } from './index';

/** true en pantallas anchas (computadora, tablet horizontal): menú lateral y 2 columnas. */
export function useIsWide(): boolean {
  const { width } = useWindowDimensions();
  return width >= WIDE_BREAKPOINT;
}
