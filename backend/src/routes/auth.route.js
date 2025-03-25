import express from "express";

const router = express.Router();

router.get("/login", (req,res)=> {
    res.send("login route gg");
});

export default router;
