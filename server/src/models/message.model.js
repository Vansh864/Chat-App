import mongoose from "mongoose";

const messageSchema = new mongoose.Schema(
  {
    sender: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      ref: "User",
      validate: {
        validator: function (value) {
          return !this.receiver || !value.equals(this.receiver);
        },
        message: "Sender and Receiver cannot be same",
      },
    },

    receiver: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      ref: "User",
    },

    text: {
      type: String,
      required: true,
      trim: true,
      maxLength: 5000,
    },
  },
  { timestamps: true },
);

messageSchema.index({
  sender: 1,
  receiver: 1,
  createdAt: -1,
});

const Message = mongoose.model("Message", messageSchema);

export default Message;
