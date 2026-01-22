import { TestBed } from '@angular/core/testing';

import { BranchContextService } from './branch-context.service';

describe('BranchContextService', () => {
  let service: BranchContextService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(BranchContextService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
