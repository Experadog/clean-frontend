import axios from "axios";

export const api = axios.create({
    baseURL: 'http://api.clean.kg/api/v1',
    headers: {
        "Content-Type": 'application/json',
    }
});



  
  