export class BaseRepository {
  constructor(model) {
    this.model = model;
  }

  create(data) {
    return this.model.create(data);
  }

  findById(id, projection = undefined) {
    return this.model.findById(id, projection);
  }

  findOne(filter, projection = undefined) {
    return this.model.findOne(filter, projection);
  }

  find(filter = {}, projection = undefined, options = {}) {
    return this.model.find(filter, projection, options);
  }

  updateById(id, data, options = { new: true }) {
    return this.model.findByIdAndUpdate(id, data, options);
  }

  updateOne(filter, data, options = {}) {
    return this.model.findOneAndUpdate(filter, data, { new: true, ...options });
  }

  deleteById(id) {
    return this.model.findByIdAndDelete(id);
  }
}
