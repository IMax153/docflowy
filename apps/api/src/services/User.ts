import { Context, Schema } from "effect";

// Define a schema for the "User"
export class User extends Schema.Class<User>("User")({ id: Schema.Number }) {}

// Define a Context.Tag for the authenticated user
export class CurrentUser extends Context.Tag("CurrentUser")<
  CurrentUser,
  User
>() {}
