import EventForm from "@/interfaces/forms/Event";

const eventInitialValues: EventForm = {
  title: "",
  description: "",
  location: "",
  country: "",
  start_date: "",
  end_date: "",
  img: "",
  min_age: "",
  max_age: "",
  min_to_pay: "",
  total_to_pay: "",
  category: "Default",
  link_to_pay: "",
  private: false,
};

export default eventInitialValues;
