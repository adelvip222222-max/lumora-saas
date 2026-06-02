// Browser stub for mongoose — server-only package
const noop = () => {};
const asyncNoop = async () => ({});

// Chainable query object
function makeChainable(resolveValue = []) {
  const q = {
    _resolve: resolveValue,
    sort: function() { return this; },
    limit: function() { return this; },
    skip: function() { return this; },
    select: function() { return this; },
    populate: function() { return this; },
    lean: function() { return this; },
    where: function() { return this; },
    in: function() { return this; },
    or: function() { return this; },
    and: function() { return this; },
    ne: function() { return this; },
    gt: function() { return this; },
    lt: function() { return this; },
    gte: function() { return this; },
    lte: function() { return this; },
    regex: function() { return this; },
    exec: async function() { return this._resolve; },
    then: function(resolve, reject) { return Promise.resolve(this._resolve).then(resolve, reject); },
    catch: function(reject) { return Promise.resolve(this._resolve).catch(reject); },
  };
  return q;
}

class Schema {
  constructor(definition, opts) {
    this.definition = definition || {};
    this.options = opts || {};
    this.methods = {};
    this.statics = {};
    this.query = {};
    this.paths = {};
    this._indexes = [];
    this._plugins = [];
  }
  virtual(name) { return { get: (fn) => this, set: (fn) => this }; }
  index(fields, opts) { this._indexes.push({ fields, opts }); return this; }
  pre(hook, fn) { return this; }
  post(hook, fn) { return this; }
  plugin(fn, opts) { this._plugins.push(fn); return this; }
  set(key, val) { return this; }
  path(name) { return { validate: noop, required: false }; }
  add(obj) { return this; }
}
Schema.Types = {
  ObjectId: String,
  Mixed: Object,
  Decimal128: Number,
  Map: Map,
  Buffer: ArrayBuffer,
};

const modelCache = {};
const makeModel = (name, schema) => {
  function M(data) {
    Object.assign(this, data || {});
  }
  M.modelName = name || "Model";
  // Static query methods — all return chainable
  M.find = (query) => makeChainable([]);
  M.findOne = (query) => makeChainable(null);
  M.findById = (id) => makeChainable(null);
  M.findByIdAndUpdate = (id, update, opts) => makeChainable(null);
  M.findByIdAndDelete = (id) => makeChainable(null);
  M.findOneAndUpdate = (query, update, opts) => makeChainable(null);
  M.findOneAndDelete = (query) => makeChainable(null);
  M.create = asyncNoop;
  M.insertMany = async () => [];
  M.updateOne = async () => ({ modifiedCount: 0 });
  M.updateMany = async () => ({ modifiedCount: 0 });
  M.deleteOne = async () => ({ deletedCount: 0 });
  M.deleteMany = async () => ({ deletedCount: 0 });
  M.countDocuments = (query) => makeChainable(0);
  M.estimatedDocumentCount = async () => 0;
  M.aggregate = async () => [];
  M.distinct = async () => [];
  M.populate = asyncNoop;
  M.where = (path) => makeChainable([]);
  M.sort = function() { return M; };
  M.limit = function() { return M; };
  M.skip = function() { return M; };
  M.select = function() { return M; };
  M.lean = function() { return M; };
  M.exec = async () => null;
  // Apply statics from schema
  if (schema?.statics) {
    Object.assign(M, schema.statics);
  }
  M.prototype.save = asyncNoop;
  M.prototype.toObject = function() { return { ...this }; };
  M.prototype.toJSON = function() { return { ...this }; };
  M.prototype.populate = function() { return this; };
  M.prototype.depopulate = function() { return this; };
  return M;
};

const mongoose = {
  connect: asyncNoop,
  disconnect: asyncNoop,
  connection: {
    readyState: 0,
    on: noop,
    once: noop,
    emit: noop,
    close: asyncNoop,
  },
  Schema,
  model: (name, schema) => {
    if (modelCache[name]) return modelCache[name];
    const M = makeModel(name, schema);
    modelCache[name] = M;
    return M;
  },
  models: modelCache,
  Types: {
    ObjectId: class ObjectId {
      constructor(id) { this._id = String(id || ''); }
      toString() { return this._id; }
      toHexString() { return this._id; }
      equals(other) { return String(other) === this._id; }
      static isValid(id) {
        if (!id) return false;
        return /^[0-9a-fA-F]{24}$/.test(String(id));
      }
    },
    Decimal128: Number,
    Map,
    Mixed: Object,
  },
  isValidObjectId: (id) => {
    if (!id) return false;
    return /^[0-9a-fA-F]{24}$/.test(String(id));
  },
  set: noop,
};

// ObjectId static (also set on the class for compatibility)
mongoose.Types.ObjectId.isValid = (id) => {
  if (!id) return false;
  return /^[0-9a-fA-F]{24}$/.test(String(id));
};

export default mongoose;
export { Schema };
export const model = mongoose.model;
export const Types = mongoose.Types;
