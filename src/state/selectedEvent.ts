import EventResponse from "@/interfaces/responses/Event";
import { createSlice } from "@reduxjs/toolkit";

const initialState: EventResponse = {
  _id: "",
  title: "",
  description: "",
  location: "",
  img: "",
  start_date: "",
  category: { _id: "", name: "" },
  end_date: "",
  comments: [],
  createdBy: {
    _id: "",
    username: "",
    first_name: "",
    last_name: "",
    profile_img: "",
  },
  ended: false,
  private: false,
};

const selectedEventSlice = createSlice({
  name: "selectedEvent",
  initialState,
  reducers: {
    setSelectedEvent: (_, action) => action.payload,
    updateSelectedEvent: (
      state,
      action: { payload: Partial<EventResponse> },
    ) => ({ ...state, ...action.payload }),
    setAuthor: (state, action) => ({ ...state, createdBy: action.payload }),
    clearSelectedEvent: () => initialState,
    setComments: (state, action) => ({
      ...state,
      comments: state.comments.concat([action.payload]),
    }),
  },
});

export const {
  setSelectedEvent,
  updateSelectedEvent,
  setAuthor,
  setComments,
  clearSelectedEvent,
} = selectedEventSlice.actions;
export default selectedEventSlice.reducer;
