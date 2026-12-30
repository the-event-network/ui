import EventResponse from "@/interfaces/responses/Event";
import { OwnProfile } from "@/interfaces/responses/User";
import { createSlice } from "@reduxjs/toolkit";

interface UserState extends OwnProfile {
  recommendedEvents: EventResponse[];
  events: EventResponse[];
  createdEvents: EventResponse[];
}

const initialState: UserState = {
  _id: "",
  email: "",
  username: "",
  first_name: "",
  last_name: "",
  address: "",
  birthdate: "",
  phone: "",
  profile_img: "",
  country: null,
  language: null,
  events: [],
  createdEvents: [],
  recommendedEvents: [],
  preferences: [],
};

const userSlice = createSlice({
  name: "user",
  initialState,
  reducers: {
    setUser: (state, action: { payload: Partial<OwnProfile> }) => ({
      ...state,
      ...action.payload,
    }),
    updateUser: (state, action) => ({ ...state, ...action.payload }),
    clearUser: () => initialState,
    setUserEvents: (state, action) => ({
      ...state,
      events: action.payload,
    }),
    setCreatedEvents: (state, action) => ({
      ...state,
      createdEvents: action.payload,
    }),
    setRecommendedEvents: (state, action) => ({
      ...state,
      recommendedEvents: action.payload,
    }),
    addUserEvent: (state, action) => ({
      ...state,
      events: state.events.concat([action.payload]),
    }),
    removeUserEvent: (state, action) => ({
      ...state,
      events: state.events.filter((item) => item._id !== action.payload),
    }),
    setPreferences: (state, action) => ({
      ...state,
      preferences: action.payload,
    }),
    removeEventFromUser: (state, action) => ({
      ...state,
      events: state.events.filter((item) => item._id !== action.payload),
      createdEvents: state.createdEvents.filter(
        (item) => item._id !== action.payload,
      ),
    }),
  },
});

export const {
  setUser,
  updateUser,
  clearUser,
  setCreatedEvents,
  setRecommendedEvents,
  setUserEvents,
  addUserEvent,
  removeUserEvent,
  setPreferences,
  removeEventFromUser,
} = userSlice.actions;
export default userSlice.reducer;
