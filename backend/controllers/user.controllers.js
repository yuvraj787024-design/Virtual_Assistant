import moment from "moment"
import geminiResponse from "../gemini.js"
import User from "../models/user.model.js"
import { response } from "express"
export const getCurrentUser = async(req, res)=>{
    try {
        const userId = req.userId
        const user=await User.findById(userId).select("-password")
        if(!user){
            return res.status(400).json({message:"user not found"})
        }

        return res.status(200).json(user)
    } catch (error) {
return res.status(400).json({message:"get current user error"})
    }
}


export const updateAssistant = async (req, res)=>{
    try {
        const {assistantName , imageUrl}=req.body
         let assistantImage;
         if(req.file){
            assistantImage = await uploadOnCloudinary(req.file.path)
         }else{
            assistantImage=imageUrl
         }

         const user=await User.findByIdAndUpdate(req.userId,{
            assistantImage, assistantName
         }, {new:true}).select("-password")

         return res.status(200).json(user)

    } catch (error) {
        return res.status(400).json({message:"Update Assistant error"})
    }
}

export const askToAssistant = async (req, res)=>{
    try {
        const {command} = req.body
        const user = await User.findById(req.userId);
        user.history.push(command)
        user.save()
        const userName = user.name
        const assistantName = user.assistantName

        const result = await geminiResponse(command, assistantName, userName)

const gemResult = result
         const type = gemResult.type

         switch(type){
            case 'get_date':
                return res.json({
                    type,
                    userInput:gemResult.userInput,
                    response:`current date is ${moment().format("YYYY-MM-DD")}`
                });
            case 'get_time':
                return res.json({
                    type,
                    userInput:gemResult.userInput,
                    response:`current time is ${moment().format("hh:mmm A")}`
                });
            case 'get_day':
                return res.json({
                    type,
                    userInput:gemResult.userInput,
                    response:`today is ${moment().format("dddd")}`
                });
            case 'get_month':
                return res.json({
                    type,
                    userInput:gemResult.userInput,
                    response:`current month is ${moment().format("MMMM")}`
                });

            case 'google_search':
            case 'youtube_search':
            case 'youtube_play':
            case 'general':
            case "calculator_open":
            case "instagram_open":
            case "facebook_open":
            case "weather_show":
            case "website_open":
                return res.json({
                    type,
                    userInput:gemResult.userInput,
                    response:gemResult.response,
                })


            default:
                return res.status(400).json({response:"I didn't understand that command."})
         }
   

    } catch(error){
    console.log("ACTUAL ERROR:", error)
    return res.status(500).json({
        response: "ask assistant error",
        error: error.message
    })
}
}

