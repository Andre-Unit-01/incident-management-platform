import { Router } from "express";

import {
  getIncidents,
  getIncidentById,
  createIncident,
  updateIncident,
} from "../controllers/incidentController.js";

//Create an Express router
const router = Router();

//Get /api/incidents
//Retrieve all incidents.
router.get("/", getIncidents);

//Get /api/incident/:id
//Retrieve one incident
router.get("/:id", getIncidentById);

//POST /api/incidents
//Create a new incident.
router.post("/", createIncident);

//PATCH  /api/incidents/:id
//Update an existing incident.
router.patch("/:id", updateIncident);

export default router;
