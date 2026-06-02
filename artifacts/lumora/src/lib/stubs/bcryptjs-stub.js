// Browser stub for bcryptjs — server-only package
const hash = async (data) => `hashed_${data}`;
const compare = async () => false;
const hashSync = (data) => `hashed_${data}`;
const compareSync = () => false;
const genSalt = async () => "salt";
const genSaltSync = () => "salt";
export default { hash, compare, hashSync, compareSync, genSalt, genSaltSync };
export { hash, compare, hashSync, compareSync, genSalt, genSaltSync };
