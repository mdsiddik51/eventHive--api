import bcrypt from "bcryptjs";

const HashPassword = async (
    plainPassword: string
) => {
    const hashedPassword = await bcrypt.hash(plainPassword, 12);
    return hashedPassword;
};

const ComparePassword = async (
    plainPassword: string,
    hashedPassword: string
) => {
    const isMatched = await bcrypt.compare(
        plainPassword,
        hashedPassword
    );
    return isMatched;
};

export {
    HashPassword,
    ComparePassword
};
