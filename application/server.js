
const express = require("express");

const app = express();
const PORT = process.env.PORT || 3000;
const APP_VERSION = process.env.APP_VERSION || "1.0.0";

// Select the page theme based on the application version
const isGreen = APP_VERSION.startsWith("2.");

const ENVIRONMENT = isGreen ? "GREEN" : "BLUE";
const BACKGROUND = isGreen ? "#16833f" : "#0645c0";

app.get("/", (req, res) => {
    res.send(`
    <!DOCTYPE html>
    <html lang="en">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <title>${ENVIRONMENT} PRODUCTION | Kubernetes Deployment Strategies</title>

        <style>
            * {
                margin: 0;
                padding: 0;
                box-sizing: border-box;
            }

            body {
                min-height: 100vh;
                min-height: 100svh;
                background: ${BACKGROUND};
                color: #ffffff;
                font-family: Arial, Helvetica, sans-serif;
                display: flex;
                align-items: center;
                justify-content: center;
                text-align: center;
                padding: 24px 18px;
            }

            .container {
                width: 100%;
                max-width: 900px;
                margin: auto;
            }

            .kubernetes {
                font-size: 48px;
                margin-bottom: 8px;
            }

            h1 {
                font-size: clamp(48px, 7vw, 76px);
                line-height: 1.05;
                font-weight: 900;
                letter-spacing: 4px;
            }

            .production {
                font-size: clamp(25px, 4vw, 42px);
                font-weight: 800;
                margin: 8px 0 16px;
                letter-spacing: 2px;
            }

            .divider {
                width: 80%;
                height: 2px;
                background: #ffffff;
                margin: 14px auto;
                border: none;
            }

            .version {
                font-size: clamp(24px, 3.5vw, 36px);
                font-weight: bold;
                margin: 18px 0;
            }

            .status {
                display: inline-block;
                border: 2px solid #ffffff;
                border-radius: 50px;
                padding: 11px 26px;
                font-size: clamp(15px, 2vw, 20px);
                font-weight: bold;
                margin-bottom: 20px;
            }

            .project {
                font-size: clamp(18px, 2.5vw, 25px);
                font-weight: bold;
                margin-bottom: 22px;
            }

            .footer {
                border-top: 2px solid #ffffff;
                padding-top: 17px;
                margin-top: 12px;
            }

            .developer {
                font-size: clamp(16px, 2vw, 21px);
                font-weight: bold;
                margin-bottom: 10px;
            }

            .github {
                font-size: clamp(14px, 1.8vw, 18px);
            }

            .github a {
                color: #ffffff;
                font-weight: bold;
                text-decoration: none;
            }

            .github a:hover {
                text-decoration: underline;
            }

            @media (max-width: 600px) {
                body {
                    padding: 20px 14px;
                }

                .kubernetes {
                    font-size: 40px;
                }

                h1 {
                    letter-spacing: 2px;
                }

                .status {
                    padding: 10px 18px;
                }

                .project {
                    margin-bottom: 18px;
                }
            }

            @media (max-height: 650px) {
                body {
                    padding-top: 12px;
                    padding-bottom: 12px;
                }

                .kubernetes {
                    font-size: 35px;
                    margin-bottom: 4px;
                }

                .production {
                    margin: 5px 0 10px;
                }

                .version {
                    margin: 10px 0;
                }

                .status {
                    margin-bottom: 12px;
                }

                .project {
                    margin-bottom: 12px;
                }

                .footer {
                    padding-top: 12px;
                    margin-top: 8px;
                }
            }
        </style>
    </head>

    <body>
        <main class="container">

            <div class="kubernetes">☸</div>

            <h1>${ENVIRONMENT}</h1>

            <div class="production">PRODUCTION</div>

            <hr class="divider">

            <div class="version">
                Version ${APP_VERSION}
            </div>

            <div class="status">
                ${ENVIRONMENT.charAt(0) + ENVIRONMENT.slice(1).toLowerCase()} Environment Active
            </div>

            <div class="project">
                Kubernetes Deployment Strategies
            </div>

            <footer class="footer">
                <div class="developer">
                    Irfan Ahmad DevOps Engineer
                </div>

                <div class="github">
                    GitHub:
                    <a href="https://github.com/Irfan-devops1"
                       target="_blank"
                       rel="noopener noreferrer">
                        Irfan-devops1
                    </a>
                </div>
            </footer>

        </main>
    </body>
    </html>
    `);
});

// Health endpoint - retained for Kubernetes probes
app.get("/health", (req, res) => {
    res.status(200).json({
        status: "healthy",
        version: APP_VERSION
    });
});

// Version endpoint - retained for deployment verification
app.get("/version", (req, res) => {
    res.json({
        application: "Kubernetes Deployment Strategies",
        environment: ENVIRONMENT,
        version: APP_VERSION
    });
});

const server = app.listen(PORT, "0.0.0.0", () => {
    console.log(`Application version ${APP_VERSION} running on port ${PORT}`);
});

process.on("SIGTERM", () => {
    console.log("SIGTERM received. Gracefully shutting down.");
    server.close(() => process.exit(0));
});
