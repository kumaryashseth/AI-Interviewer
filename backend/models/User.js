import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
      maxlength: [80, "Name must be at most 80 characters long"],
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: function () {
        return !this.googleId; 
      },
    },
      googleId:{
        type: String,
        unique: true,
        sparse: true,
      },
    prferredRole: {
      type: String,
      default: "MERN STACK DEVELOPER",
    },
  },
  { timestamps: true }
);
     


const User = mongoose.model("User", userSchema);

export default User;
