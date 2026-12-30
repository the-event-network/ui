import { ConfigProvider, DatePicker, Space, theme } from "antd";
import enUS from "antd/locale/en_US";
import esES from "antd/locale/es_ES";
import dayjs from "dayjs";
import { useFormikContext } from "formik";
import { useTranslation } from "react-i18next";
import EventForm from "@/interfaces/forms/Event";

interface IDatetimePickerProps {
  field: string;
  dateOnly?: boolean;
  readOnly?: boolean;
}

const DatetimePickerWeb = ({
  field,
  dateOnly,
  readOnly,
}: IDatetimePickerProps) => {
  const { i18n } = useTranslation();
  const isSpanish = i18n.language === "es";
  const { values, setFieldValue } = useFormikContext<EventForm>();
  const value = values[field as keyof EventForm] as string | undefined;
  return (
    <ConfigProvider
      locale={isSpanish ? esES : enUS}
      theme={{ algorithm: theme.darkAlgorithm }}
    >
      <Space direction="vertical" size={12}>
        <DatePicker
          value={value ? dayjs(value) : null}
          showTime={!dateOnly}
          showSecond={false}
          onChange={(date) => {
            if (date) setFieldValue(field, date.toISOString());
          }}
          format={
            dateOnly
              ? isSpanish
                ? "DD/MM/YYYY"
                : "MM/DD/YYYY"
              : isSpanish
                ? "DD/MM/YYYY HH:mm"
                : "MM/DD/YYYY hh:mm A"
          }
          readOnly={readOnly}
        />
      </Space>
    </ConfigProvider>
  );
};

export default DatetimePickerWeb;
