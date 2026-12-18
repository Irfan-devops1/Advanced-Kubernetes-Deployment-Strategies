
const express = require("express");

const app = express();
const PORT = process.env.PORT || 3000;
const APP_VERSION = process.env.APP_VERSION || "1.0.0";

const isCanary = APP_VERSION.startsWith("2.");
const ENVIRONMENT = isCanary ? "CANARY" : "STABLE";
const BACKGROUND = isCanary ? "#C2410C" : "#6D28D9";
const RELEASE_LABEL = isCanary ? "CANARY RELEASE" : "STABLE PRODUCTION";
const STATUS_LABEL = isCanary ? "Canary Release Active" : "Stable Production Active";

app.get("/", (req, res) => {
    res.send(`
    <!DOCTYPE html>
    <html lang="en">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>${RELEASE_LABEL} | Kubernetes Deployment Strategies</title>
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
                padding: 24px;
            }

            .container {
                width: 100%;
                max-width: 850px;
                padding: 25px 15px;
            }

            .kubernetes {
                font-size: 48px;
                margin-bottom: 18px;
            }

            .brand {
                font-size: 15px;
                font-weight: 600;
                letter-spacing: 3px;
                margin-bottom: 18px;
                opacity: 0.9;
            }

            h1 {
                font-size: clamp(48px, 7vw, 76px);
                font-weight: 800;
                letter-spacing: 3px;
                line-height: 1.1;
                margin-bottom: 8px;
            }

            .production {
                font-size: clamp(25px, 4vw, 42px);
                font-weight: 700;
                letter-spacing: 5px;
                margin-bottom: 22px;
            }

            .version {
                font-size: clamp(24px, 3.5vw, 36px);
                font-weight: 700;
                margin-bottom: 16px;
            }

            .status {
                display: inline-block;
                background: rgba(255,255,255,0.18);
                border: 1px solid rgba(255,255,255,0.5);
                border-radius: 30px;
                padding: 12px 24px;
                font-size: clamp(15px, 2vw, 20px);
                font-weight: 600;
                margin-bottom: 25px;
            }

            .project {
                font-size: clamp(18px, 2.5vw, 25px);
                font-weight: 600;
                margin-bottom: 35px;
            }

            .divider {
                width: 100%;
                max-width: 420px;
                height: 1px;
                background: rgba(255,255,255,0.45);
                margin: 0 auto 22px;
            }

            .developer {
                font-size: clamp(16px, 2vw, 21px);
                font-weight: 700;
                margin-bottom: 10px;
            }

            .github {
                font-size: 16px;
                font-weight: 500;
            }

            .github a {
                color: #ffffff;
                text-decoration: underline;
            }

            @media (max-width: 600px) {
                body {
                    padding: 15px;
                }

                .container {
                    padding: 20px 5px;
                }

                .kubernetes {
                    font-size: 40px;
                }

                .brand {
                    font-size: 12px;
                    letter-spacing: 2px;
                }

                .production {
                    letter-spacing: 3px;
                }

                .status {
                    padding: 10px 17px;
                }

                .project {
                    margin-bottom: 25px;
                }
            }

            @media (max-height: 650px) {
                .container {
                    padding: 10px;
                }

                .kubernetes {
                    font-size: 35px;
                    margin-bottom: 10px;
                }

                .brand {
                    margin-bottom: 10px;
                }

                .production {
                    margin-bottom: 12px;
                }

                .version {
                    margin-bottom: 10px;
                }

                .status {
                    margin-bottom: 15px;
                }

                .project {
                    margin-bottom: 18px;
                }

                .divider {
                    margin-bottom: 14px;
                }
            }
        </style>
    </head>
    <body>
        <main class="container">
            <div class="kubernetes">☸</div>

            <div class="brand">KUBERNETES DEPLOYMENT STRATEGIES</div>

            <h1>${ENVIRONMENT}</h1>

            <div class="production">
                ${isCanary ? "RELEASE" : "PRODUCTION"}
            </div>

            <div class="version">
                Version ${APP_VERSION}
            </div>

            <div class="status">
                ${STATUS_LABEL}
            </div>

            <div class="project">
                Canary Deployment Strategy
            </div>

            <div class="divider"></div>

            <div class="developer">
                Irfan Ahmad DevOps Engineer
            </div>

            <div class="github">
                GitHub:
                <a href="https://github.com/Irfan-devops1" target="_blank" rel="noopener noreferrer">
                    Irfan-devops1
                </a>
            </div>
        </main>
    </body>
    </html>
    `);
});

app.get("/health", (req, res) => {
    res.status(200).json({
        status: "healthy",
        version: APP_VERSION
    });
});

app.get("/version", (req, res) => {
    res.status(200).json({
        application: "Kubernetes Deployment Strategies",
        environment: ENVIRONMENT,
        version: APP_VERSION
    });
});

process.on("SIGTERM", () => {
    console.log("SIGTERM received. Shutting down gracefully.");
    process.exit(0);
});

app.listen(PORT, () => {
    console.log(`${ENVIRONMENT} version ${APP_VERSION} running on port ${PORT}`);
});
