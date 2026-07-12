import type React from 'react';
import type { ThemeMode } from './settings';

export type ToastType = 'success' | 'error' | 'warning' | 'info';

export interface ToastItem {
  id:        string;
  message:   string;
  type:      ToastType;
  duration?: number;
}

export interface ModalState {
  open:     boolean;
  title?:   string;
  message?: string;
}

export interface BreadcrumbItem {
  label: string;
  path?: string;
}

export interface TableColumn<T> {
  key:       keyof T;
  label:     string;
  sortable?: boolean;
  width?:    string;
  render?:   (value: T[keyof T], row: T) => React.ReactNode;
}

export interface SortState {
  key:       string;
  direction: 'asc' | 'desc';
}

export interface FilterOption {
  value:  string;
  label:  string;
  count?: number;
}

export interface NavItem {
  path:   string;
  label:  string;
  icon?:  React.ReactNode;
  badge?: string | number;
}

export interface ThemePreview {
  id:      ThemeMode;
  label:   string;
  bg:      string;
  surface: string;
  accent:  string;
}

export interface PaginationState {
  page:       number;
  limit:      number;
  total:      number;
  totalPages: number;
}

export interface AsyncState<T> {
  data:    T | null;
  loading: boolean;
  error:   string | null;
}

export type Size = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

export type Placement =
  | 'top'
  | 'top-start'
  | 'top-end'
  | 'bottom'
  | 'bottom-start'
  | 'bottom-end'
  | 'left'
  | 'right';