import axios from "axios";

export const api = axios.create({
    baseURL: 'https://api.v1.clean.kg/api/v1',
    headers: {
        "Content-Type": 'application/json',
    }
});



  
  