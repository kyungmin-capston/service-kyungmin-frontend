import { View, Text, TouchableOpacity } from "react-native";
import { classStyle } from "@/styles/classNames";

export type PaginationProps = {
  /** 1-based */
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
};

function buildPageItems(current: number, total: number): Array<number | "ellipsis"> {
  if (total < 1) return [];
  if (total === 1) return [1];

  if (total <= 5) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }

  const set = new Set<number>();
  set.add(1);
  set.add(total);
  for (let p = current - 2; p <= current + 2; p++) {
    if (p >= 1 && p <= total) set.add(p);
  }

  const sorted = [...set].sort((a, b) => a - b);
  const out: Array<number | "ellipsis"> = [];
  for (let i = 0; i < sorted.length; i++) {
    const n = sorted[i];
    if (i > 0 && n - sorted[i - 1] > 1) {
      out.push("ellipsis");
    }
    out.push(n);
  }

  return out;
}

export function Pagination({ currentPage, totalPages, onPageChange }: PaginationProps) {
  const items = buildPageItems(currentPage, totalPages);
  const canGoPrev = currentPage > 1;
  const canGoNext = currentPage < totalPages;

  return (
    <View style={classStyle("pagination__root")}>
      {canGoPrev && (
        <TouchableOpacity
          style={classStyle("pagination__nav-button")}
          onPress={() => onPageChange(currentPage - 1)}
          activeOpacity={0.7}
          accessibilityRole="button"
          accessibilityLabel="이전 페이지"
        >
          <Text style={classStyle("pagination__nav-label")}>{"‹"}</Text>
        </TouchableOpacity>
      )}

      {items.map((item, index) =>
        item === "ellipsis" ? (
          <Text key={`ellipsis-${index}`} style={classStyle("pagination__ellipsis")}>
            …
          </Text>
        ) : (
          <TouchableOpacity
            key={item}
            style={classStyle(
              "pagination__page-button",
              item === currentPage && "pagination__page-button-active",
            )}
            onPress={() => onPageChange(item)}
            activeOpacity={0.7}
            accessibilityRole="button"
            accessibilityState={{ selected: item === currentPage }}
            accessibilityLabel={`${item}페이지`}
          >
            <Text style={classStyle(item === currentPage ? "pagination__page-button-text" : "pagination__page-label")}>
              {item}
            </Text>
          </TouchableOpacity>
        ),
      )}

      {canGoNext && (
        <TouchableOpacity
          style={classStyle("pagination__nav-button")}
          onPress={() => onPageChange(currentPage + 1)}
          activeOpacity={0.7}
          accessibilityRole="button"
          accessibilityLabel="다음 페이지"
        >
          <Text style={classStyle("pagination__nav-label")}>{"›"}</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}
