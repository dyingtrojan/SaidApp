import DateTimePicker, { DateTimePickerAndroid } from "@react-native-community/datetimepicker";
import { Platform } from "react-native";
import {
  dataValida,
  deISOData,
  formatarData,
  formatarDataHora,
  paraDataISO,
  paraInputLocal,
} from "@/lib/datas";
import { Button } from "./button";

type DateFieldProps = {
  value: Date;
  onChange: (data: Date) => void;
  mode?: "date" | "datetime";
  maximumDate?: Date;
  minimumDate?: Date;
};


export function DateField({ value, onChange, mode = "date", maximumDate, minimumDate }: DateFieldProps) {
  const soData = mode === "date";

  if (Platform.OS === "web") {
    return (
      <input
        type={soData ? "date" : "datetime-local"}
        value={dataValida(value) ? (soData ? paraDataISO(value) : paraInputLocal(value)) : ""}
        max={maximumDate ? (soData ? paraDataISO(maximumDate) : paraInputLocal(maximumDate)) : undefined}
        min={minimumDate ? (soData ? paraDataISO(minimumDate) : paraInputLocal(minimumDate)) : undefined}
        onChange={(e) => {
          if (!e.target.value) return;
          const nova = soData ? deISOData(e.target.value) : new Date(e.target.value);
          if (nova && dataValida(nova)) onChange(nova);
        }}
        style={{
          height: 40,
          width: 220,
          padding: 5,
          borderRadius: 10,
          border: "1px solid #000",
          backgroundColor: "transparent",
        }}
      />
    );
  }

  if (Platform.OS === "android") {
    const abrir = () => {
      DateTimePickerAndroid.open({
        value,
        mode: "date",
        minimumDate,
        maximumDate,
        onChange: (evento, escolhida) => {
          if (evento.type !== "set" || !escolhida) return;
          const nova = new Date(value);
          nova.setFullYear(escolhida.getFullYear(), escolhida.getMonth(), escolhida.getDate());
          if (soData) {
            onChange(nova);
            return;
          }
          DateTimePickerAndroid.open({
            value: nova,
            mode: "time",
            is24Hour: true,
            onChange: (evento2, hora) => {
              if (evento2.type !== "set" || !hora) return;
              const final = new Date(nova);
              final.setHours(hora.getHours(), hora.getMinutes(), 0, 0);
              onChange(final);
            },
          });
        },
      });
    };
    return <Button text={soData ? formatarData(value) : formatarDataHora(value)} onClick={abrir} />;
  }

  
  return (
    <DateTimePicker
      value={value}
      mode={soData ? "date" : "datetime"}
      display="compact"
      minimumDate={minimumDate}
      maximumDate={maximumDate}
      onChange={(_, escolhida) => {
        if (escolhida) onChange(escolhida);
      }}
    />
  );
}
