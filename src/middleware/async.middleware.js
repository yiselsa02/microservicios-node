export const conManejoDeErrores = (controlador) => async (req, res, next) => {
    try {
        await controlador(req, res, next);
    } catch (error) {
        next(error);
    }
};
