import EventForm from "@/interfaces/forms/Event";
import {
  DateTimePickerAndroid,
  DateTimePickerEvent,
} from "@react-native-community/datetimepicker";
import { useTranslation } from "react-i18next";
import { formatDate } from "@/utils/formatDate";
import GenericButton from "./GenericButton";
import { useFormikContext } from "formik";

interface IDatetimePickerProps {
  field: string;
  dateOnly?: boolean;
  readOnly?: boolean;
}

const DatetimePickerMobile = ({ field, readOnly }: IDatetimePickerProps) => {
  const { t, i18n } = useTranslation();
  const { values, setFieldValue } = useFormikContext<EventForm>();
  const date = values[field as keyof EventForm] as string;
  const formattedDate = date ? formatDate(date, i18n.language) : "";

  const selectDate = (_: DateTimePickerEvent, selectedDate?: Date) => {
    DateTimePickerAndroid.open({
      mode: "time",
      value: new Date(),
      onChange: (_: DateTimePickerEvent, selectedDate2?: Date) => {
        if (!selectedDate || !selectedDate2) return;
        const dateString = selectedDate.toISOString().split("T")[0];
        const time = selectedDate2.toISOString().split("T")[1];
        setFieldValue(field, `${dateString}T${time}`);
      },
    });
  };

  return (
    <GenericButton
      text={formattedDate || t("common.selectDate")}
      onPress={() => {
        if (readOnly) return;
        DateTimePickerAndroid.open({
          value: new Date(),
          onChange: selectDate,
        });
      }}
    />
  );
};

export default DatetimePickerMobile;
