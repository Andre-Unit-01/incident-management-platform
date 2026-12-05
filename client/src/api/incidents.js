//Read the backend API URL from the Vite environment variables.
const API_URL = import.meta.env.VITE_API_URL;

//Send  an HTTP request and handle the response
async function request(url, options = {}) {
  //Make the request to the backend
  const response = await fetch(url, {
    ...options,

    //Tell Express that we are sending JSON.
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
  });

  //Covert the response into JavaScript data.
  const data = await response.json();

  //Check whether the request was successful
  if (!response.ok) {
    throw new Error(data.message || "Something went wrong");
  }

  //Return the reponse data to the calling function.
  return data;
}

//Get /api/incidents
//Retrieve all incidents
export async function getIncidents() {
  const data = await request(`${API_URL}/incidents`);
  return data.data;
}

//Get /api/incidents/:id
//Retrive one incident by its MongoDB ID.
export async function getIncidentById(id) {
  const data = await request(`${API_URL}/incidents/${id}`);
  return data.data;
}

//POST /api/incidents
//Create a new incident.
export async function createIncident(incident) {
  const data = await request(`${API_URL}/incidents`, {
    method: "POST",
    body: JSON.stringify(incident),
  });
  return data.data;
}

//PATCH /api/incidents/:id
//Update an exisiting incident
export async function updateIncident(id, updates) {
  const data = await request(`${API_URL}/incidents/${id}`, {
    method: "PATCH",
    body: JSON.stringify(updates),
  });
  return data.data;
}
