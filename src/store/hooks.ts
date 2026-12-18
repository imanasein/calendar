import {
  useDispatch as useAppDispatch,
  useSelector as useAppSelector,
} from "react-redux";
import type { AppDispatch, RootState } from "./index";

/** Типизированный dispatch */
export const useDispatch = useAppDispatch.withTypes<AppDispatch>();
/** Типизированный selector */
export const useSelector = useAppSelector.withTypes<RootState>();
