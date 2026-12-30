import { PublicProfile } from "@/interfaces/responses/User";
import { createSlice } from "@reduxjs/toolkit";

const initialState: PublicProfile[] = [];

const contactsSlice = createSlice({
  name: "contacts",
  initialState,
  reducers: {
    setContacts: (_, action) => action.payload,
  },
});

export const { setContacts } = contactsSlice.actions;
export default contactsSlice.reducer;
