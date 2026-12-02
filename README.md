# Lash Booking -- Lash & Brow Appointment Website

A responsive website for a lash and brow beauty business, designed to
showcase services and previous work while allowing customers to book
appointments online.

The project combines a customer-facing website with an appointment
scheduling flow powered by Google Apps Script and Google Sheets.

## Features

### Business Website

-   Business landing page with branding and visual content.
-   Work gallery with an image preview modal.
-   Quick-access contact and social links, including WhatsApp, phone,
    Instagram, Facebook, and Waze.
-   Hebrew, right-to-left (RTL) interface.

### Online Appointment Booking

-   Interactive calendar for selecting an appointment date.
-   Available time-slot selection.
-   Retrieves existing appointments to prevent customers from selecting
    already-booked slots.
-   Booking summary before final confirmation.
-   Customer form with name, phone number, and optional notes.
-   Client-side validation for customer details.
-   Booking availability is synchronized with Google Sheets.

### Google Workspace Integration

-   Google Apps Script handles booking submissions and appointment
    availability requests.
-   Google Sheets is used as the appointment data store.
-   New bookings are added to the appointment sheet.
-   Email notifications are sent to the business owner when a new
    appointment is submitted.

## Technology Stack

  -----------------------------------------------------------------------
  Technology                          Purpose
  ----------------------------------- -----------------------------------
  HTML5                               Website structure and booking pages

  CSS3                                Layout, styling, and responsive
                                      presentation

  JavaScript (Vanilla)                Gallery interactions, calendar,
                                      validation, and booking flow

  Google Apps Script                  Server-side booking operations and
                                      integration

  Google Sheets                       Appointment data storage

  Netlify / Static Hosting            Suitable for hosting the frontend
                                      as a static website
  -----------------------------------------------------------------------

> This project uses vanilla JavaScript. It is not built with React or
> another frontend framework.

## Project Structure

``` text
ML_WEB/
├── index.html
├── booking.html
├── css/
│   ├── index_style.css
│   └── booking_style.css
├── js/
│   ├── index_script.js
│   └── booking_script.js
└── images/
    └── website images and branding assets

google-apps-script/
└── Code.gs
```

The `google-apps-script/Code.gs` file contains the backend script. Add
this folder when including the sanitized Apps Script source in the
repository.

## How It Works

1.  A customer visits the business website and opens the appointment
    booking page.
2.  The booking page requests existing appointment dates and times from
    the Google Apps Script Web App.
3.  The customer selects an available date and time and enters their
    contact details.
4.  The frontend submits the booking information to the Apps Script
    endpoint.
5.  The Apps Script checks the requested date and time against the
    Google Sheet and records the appointment.
6.  An email notification is sent to the business owner after a new
    booking is added.

## Setup

### 1. Frontend

Clone the repository:

``` bash
git clone https://github.com/<your-username>/<your-repository>.git
cd <your-repository>
```

Open `ML_WEB/index.html` in a browser, or run the folder using a local
static development server.

No Node.js installation or frontend build step is required for the
current vanilla HTML, CSS, and JavaScript implementation.

### 2. Google Apps Script Backend

The booking system requires a Google Apps Script Web App connected to a
Google Sheet.

1.  Create a Google Sheet for appointment records.
2.  Create a Google Apps Script project connected to that spreadsheet.
3.  Add the backend code from `google-apps-script/Code.gs`.
4.  Configure the spreadsheet and notification email settings.
5.  Deploy the script as a Web App and review its access permissions.
6.  Copy the deployed Web App URL.

### 3. Configure the API Endpoint

In `ML_WEB/js/booking_script.js`, configure the Web App URL:

``` javascript
const WEB_APP_URL = 'YOUR_GOOGLE_APPS_SCRIPT_WEB_APP_URL';
const FETCH_APPOINTMENTS_URL = `${WEB_APP_URL}?action=getAppointments`;
```

Replace the placeholder with the URL of your own deployed Apps Script
Web App.

The frontend booking and availability features will not work until a
valid backend endpoint and spreadsheet are configured.

## Configuration Notes

-   The Google Sheet must use the worksheet name expected by the Apps
    Script configuration.
-   Keep notification email addresses and business-specific settings out
    of public example code.
-   Use a separate demo spreadsheet with sample data when testing or
    demonstrating the project.
-   Do not commit real customer names, phone numbers, appointment
    records, or other private business information.

## Security and Privacy

The Apps Script Web App URL is an endpoint, not a password. A URL
included in frontend JavaScript can be viewed by website visitors.

Before using this project in production: - Review the Apps Script
deployment and spreadsheet permissions. - Validate incoming data on the
server, not only in the browser. - Consider abuse prevention and request
throttling for public booking submissions. - Avoid exposing customer
information through public availability responses. - Use only business
assets and contact details that you are authorized to publish.

## Project Scope

This repository demonstrates a small business website and an integrated
appointment booking workflow. It does not include an online payment
system or a separate business administration dashboard.

## Author

Developed as a web development project, combining frontend
implementation with a Google Apps Script and Google Sheets backend.
