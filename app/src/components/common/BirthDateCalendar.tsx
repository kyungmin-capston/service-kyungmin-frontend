import { useEffect, useMemo, useState } from "react";
import { View, Text, TouchableOpacity, Modal, Pressable } from "react-native";
import { format, subYears } from "date-fns";
import { ko } from "date-fns/locale";
import { CalendarDays, X } from "lucide-react";
import { Calendar } from "@/components/ui/calendar";
import { colors } from "@/styles";
import { classStyle } from "@/styles/classNames";

interface BirthDateCalendarProps {
  value: Date | null;
  onChange: (date: Date | null) => void;
  disabled?: boolean;
}

const today = () => {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
};

const minBirthDate = () => subYears(today(), 30);

function clampMonth(date: Date, minDate: Date, maxDate: Date): Date {
  const clamped = new Date(date.getFullYear(), date.getMonth(), 1);
  const minMonth = new Date(minDate.getFullYear(), minDate.getMonth(), 1);
  const maxMonth = new Date(maxDate.getFullYear(), maxDate.getMonth(), 1);
  if (clamped < minMonth) return minMonth;
  if (clamped > maxMonth) return maxMonth;
  return clamped;
}

export function formatPetBirthDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function CalendarPanel({
  value,
  onChange,
  onClose,
}: {
  value: Date | null;
  onChange: (date: Date | null) => void;
  onClose: () => void;
}) {
  const maxDate = today();
  const minDate = minBirthDate();
  const [displayMonth, setDisplayMonth] = useState<Date>(() => value ?? maxDate);

  useEffect(() => {
    if (value) {
      setDisplayMonth(value);
    }
  }, [value]);

  const yearOptions = useMemo(() => {
    const years: number[] = [];
    for (let y = maxDate.getFullYear(); y >= minDate.getFullYear(); y -= 1) {
      years.push(y);
    }
    return years;
  }, [minDate, maxDate]);

  const monthOptions = useMemo(() => {
    const year = displayMonth.getFullYear();
    const start = year === minDate.getFullYear() ? minDate.getMonth() : 0;
    const end = year === maxDate.getFullYear() ? maxDate.getMonth() : 11;
    const months: number[] = [];
    for (let m = start; m <= end; m += 1) {
      months.push(m);
    }
    return months;
  }, [displayMonth, minDate, maxDate]);

  const handleYearChange = (year: number) => {
    const next = clampMonth(new Date(year, displayMonth.getMonth(), 1), minDate, maxDate);
    setDisplayMonth(next);
  };

  const handleMonthChange = (month: number) => {
    const next = clampMonth(new Date(displayMonth.getFullYear(), month, 1), minDate, maxDate);
    setDisplayMonth(next);
  };

  const handleSelect = (date: Date | undefined) => {
    onChange(date ?? null);
    if (date) {
      onClose();
    }
  };

  return (
    <>
      <View style={classStyle("birth-date-calendar__modal-header")}>
        <Text style={classStyle("birth-date-calendar__modal-title")}>생년월일 선택</Text>
        <TouchableOpacity style={classStyle("birth-date-calendar__modal-close-button")} onPress={onClose}>
          <X size={20} color={colors.textSecondary} />
        </TouchableOpacity>
      </View>

      <View style={classStyle("birth-date-calendar__calendar-wrap")}>
        <div className="birth-date-calendar__calendar-panel">
          <div className="birth-date-calendar__picker-row">
            <select
              className="birth-date-calendar__select"
              value={displayMonth.getFullYear()}
              onChange={(e) => handleYearChange(Number(e.target.value))}
              aria-label="연도 선택"
            >
              {yearOptions.map((year) => (
                <option key={year} value={year}>
                  {year}년
                </option>
              ))}
            </select>
            <select
              className="birth-date-calendar__select"
              value={displayMonth.getMonth()}
              onChange={(e) => handleMonthChange(Number(e.target.value))}
              aria-label="월 선택"
            >
              {monthOptions.map((month) => (
                <option key={month} value={month}>
                  {month + 1}월
                </option>
              ))}
            </select>
          </div>

          <Calendar
            mode="single"
            selected={value ?? undefined}
            onSelect={handleSelect}
            disabled={{ before: minDate, after: maxDate }}
            month={displayMonth}
            onMonthChange={setDisplayMonth}
            disableNavigation
            locale={ko}
            className="w-full p-0"
            classNames={{
              caption: "hidden",
              nav: "hidden",
              months: "w-full",
              month: "w-full flex flex-col gap-1",
              table: "w-full border-collapse",
              head_row: "flex w-full",
              head_cell:
                "flex-1 text-muted-foreground text-center font-normal text-[0.8rem] py-1",
              row: "flex w-full mt-1",
              cell: "flex-1 p-0 text-center text-sm relative [&:has([aria-selected])]:rounded-md",
              day: "mx-auto h-9 w-9 p-0 font-normal aria-selected:opacity-100",
              day_selected:
                "bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground",
              day_today: "bg-accent text-accent-foreground",
              day_outside: "text-muted-foreground opacity-50",
              day_disabled: "text-muted-foreground opacity-50",
            }}
            components={{
              Caption: () => <></>,
            }}
          />
        </div>
      </View>
    </>
  );
}

export function BirthDateCalendar({ value, onChange, disabled = false }: BirthDateCalendarProps) {
  const [open, setOpen] = useState(false);

  const openCalendar = () => {
    if (!disabled) {
      setOpen(true);
    }
  };

  return (
    <View style={classStyle("birth-date-calendar__container")}>
      <View style={classStyle(
        "birth-date-calendar__trigger-row",
        disabled && "birth-date-calendar__trigger-row-disabled",
      )}>
        <TouchableOpacity
          style={classStyle("birth-date-calendar__trigger-text-wrap")}
          onPress={openCalendar}
          disabled={disabled}
          activeOpacity={0.7}
        >
          <Text style={classStyle(value ? "birth-date-calendar__selected-text" : "birth-date-calendar__placeholder-text")}>
            {value ? format(value, "yyyy년 M월 d일", { locale: ko }) : "날짜를 선택하세요"}
          </Text>
        </TouchableOpacity>

        <View style={classStyle("birth-date-calendar__trigger-actions")}>
          {value && !disabled ? (
            <TouchableOpacity
              style={classStyle("birth-date-calendar__clear-button")}
              onPress={() => onChange(null)}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              <X size={18} color={colors.textTertiary} />
            </TouchableOpacity>
          ) : null}
          <TouchableOpacity
            style={classStyle("birth-date-calendar__icon-button")}
            onPress={openCalendar}
            disabled={disabled}
            hitSlop={{ top: 4, bottom: 4, left: 4, right: 4 }}
          >
            <CalendarDays size={20} color={colors.primary} />
          </TouchableOpacity>
        </View>
      </View>

      <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
        <View style={classStyle("birth-date-calendar__modal-overlay")}>
          <Pressable style={classStyle("absolute-fill")} onPress={() => setOpen(false)} />
          <View style={classStyle("birth-date-calendar__modal-card")}>
            <CalendarPanel value={value} onChange={onChange} onClose={() => setOpen(false)} />
          </View>
        </View>
      </Modal>
    </View>
  );
}
