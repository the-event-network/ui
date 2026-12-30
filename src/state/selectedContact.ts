import { PublicProfile } from "@/interfaces/responses/User";
import { createSlice } from "@reduxjs/toolkit";

const initialState: PublicProfile = {
  _id: "",
  first_name: "",
  last_name: "",
  profile_img: "",
  username: "",
  country: null,
};

const selectedContactSlice = createSlice({
  name: "selectedContact",
  initialState,
  reducers: {
    setSelectedContact: (_, action) => action.payload,
  },
});

export const { setSelectedContact } = selectedContactSlice.actions;
export default selectedContactSlice.reducer;
