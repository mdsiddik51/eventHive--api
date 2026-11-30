import app from "./app";
import initDB from "./config/db";
import config from "./config/env";



initDB()
    .then(() => {
        const server = app.listen(config.port, () => {
            console.log(`SERVER IS RUNINIG ON PORT ${config.port}`);
        });
        server.on("error", (error: NodeJS.ErrnoException) => {
            console.log("ERROR : ", error.message);
        });
    })
    .catch((error: unknown) => {
        console.log(`DATABASE INITIALIZATION FAILED ${error}`);
});
